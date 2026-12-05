package demo.desk;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import java.time.LocalDate;
@SpringBootApplication
public class DeskApplication {
 public static void main(String[] args) { SpringApplication.run(DeskApplication.class,args); }
 @Bean CommandLineRunner seed(DeskRepository repo) {
  return args -> { if (repo.all().isEmpty()) {
  repo.insert("1",new DeskRecord.Input("Service mailbox labels","East records reviewer","Service correspondence","Draft","LABEL-17",LocalDate.now().plusDays(2),"Review the first observation against the approved plan.",1,3));
  repo.insert("2",new DeskRecord.Input("Supplier email sample","Operations desk","Supplier paperwork","Comparing","LABEL-18",LocalDate.now().plusDays(6),"The assigned reviewer has a follow-up check scheduled.",2,4));
  repo.insert("3",new DeskRecord.Input("Policy archive batch","West review team","Policy notes","Agreed","LABEL-19",LocalDate.now().plusDays(10),"The team confirmed the result and kept a note of the evidence.",0,3));
  repo.insert("4",new DeskRecord.Input("Library mail desk checks","East records reviewer","Service correspondence","Draft","LABEL-21",LocalDate.now().plusDays(14),"Ask the coordinator to review before completion.",1,2));
  repo.insert("5",new DeskRecord.Input("Service provider documents","Operations desk","Supplier paperwork","Comparing","LABEL-22",LocalDate.now().plusDays(18),"Compare the remaining work with the agreed reference.",2,3));
  repo.insert("6",new DeskRecord.Input("Regional policy samples","West review team","Policy notes","Agreed","LABEL-23",LocalDate.now().plusDays(22),"The reviewer resolved the gap and recorded the outcome.",0,4));
  }};
 }
}
