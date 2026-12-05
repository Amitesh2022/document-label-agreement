package demo.desk;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import java.net.URI;
import java.net.http.*;
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,properties="spring.datasource.url=jdbc:h2:mem:desk;DB_CLOSE_DELAY=-1")
class DeskIntegrationTest {
 @LocalServerPort int port;
 HttpResponse<String> send(String method,String path,String body) throws Exception {
  var req=HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api"+path)).header("Content-Type","application/json")
   .method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(body)).build();
  return HttpClient.newHttpClient().send(req,HttpResponse.BodyHandlers.ofString());
 }
 String input(String title,String stage,String ref,int amount,int target){return """
 {"title":"%s","owner":"Example team","category":"Service correspondence","stage":"%s","context":"%s","due":"2027-03-02","notes":"The reviewer compared the record and confirmed the result.","amount":%d,"target":%d}
 """.formatted(title,stage,ref,amount,target);}
 @Test void healthSearchAndStage() throws Exception {
  assertEquals(200,send("GET","/health",null).statusCode());
  assertTrue(send("GET","/records?q=Service",null).body().contains("Service mailbox labels"));
  assertEquals("[]",send("GET","/records?q=not-there",null).body());
  var filtered=send("GET","/records?stage=Agreed",null).body();
  assertTrue(filtered.contains("Policy archive batch"));
  assertFalse(filtered.contains("Library webinar opening cues"));
 }
 @Test void createAndFindUniqueRecord() throws Exception {
  var draft=input("Unique evidence record","Draft","LABEL-27",1,3);
  assertEquals(201,send("POST","/records",draft).statusCode());
  assertEquals(409,send("POST","/records",draft).statusCode());
  assertTrue(send("GET","/records?q=unique",null).body().contains("Unique evidence record"));
 }
 @Test void validateAndUpdate() throws Exception {
  var rejected=send("POST","/records",input("Ineligible","Agreed","LABEL-28",1,3));
  assertEquals(400,rejected.statusCode());
  assertTrue(rejected.body().contains("Resolve every open label disagreement before agreeing this sample."));
  assertEquals(400,send("POST","/records","{}").statusCode());
  assertEquals(400,send("POST","/records",input("Bad count","Draft","LABEL-28",121,3)).statusCode());
  var closed=input("Revised record","Agreed","LABEL-18",0,3);
  assertEquals(404,send("PUT","/records/missing",closed).statusCode());
  assertEquals(200,send("PUT","/records/2",closed).statusCode());
  assertTrue(send("GET","/records?q=revised",null).body().contains("Revised record"));
 }
}
