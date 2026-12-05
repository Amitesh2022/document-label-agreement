import {LitElement,html,nothing,unsafeCSS} from 'lit'
import {repeat} from 'lit/directives/repeat.js'
import styles from './style.css?inline'
import './style.css'
import {Desk,select,categories,stages,value,formatDate,type State} from './desk'
const count=(state:State)=>Object.fromEntries(stages.map(stage=>[stage,state.records.filter(r=>r.stage===stage).length]))
class LabelAgreementDesk extends LitElement {
 static styles=unsafeCSS(styles)
 static properties={view:{state:true}}
 private desk=new Desk()
 private stop?:()=>void
 private unsubscribe?:()=>void
 declare private view:State
 constructor(){super();this.view=this.desk.state}
 connectedCallback(){super.connectedCallback();this.unsubscribe=this.desk.subscribe(s=>{this.view=s});this.stop=this.desk.start()}
 disconnectedCallback(){this.stop?.();this.unsubscribe?.();super.disconnectedCallback()}
 render(){
  const {desk,view:s}=this
  const visible=select(s.records,s.query,s.filter,s.sort,s.stageFilter)
  const totals=count(s)
  return html`
<header class="top"><div class="wrap bar"><a class="brand" href="#board"><span class="mark" aria-hidden="true">◇</span>Document Label Agreement</a><nav aria-label="Workspace"><a href="#board" aria-current=${s.page==='board' ? 'page' : null}>Samples</a><a href="#guide" aria-current=${s.page==='guide' ? 'page' : null}>Label guide</a><a href="#evidence">Agreed samples</a></nav></div></header>
<main class="wrap">
${s.page==='board'?html`
<section class="hero"><div><p class="eyebrow">RECORDS REVIEW / LABEL AGREEMENT / WORK QUEUE</p><h1>Document Label Agreement</h1><p class="lead">Review disagreements between suggested labels and reference labels before approving a document sample.</p></div><button type="button" @click=${(e:Event)=>{desk.edit()}}>New label sample</button></section>
<section class="stats" aria-label="Label samples by stage">${repeat(stages,stage=>stage,stage=>html`<div class="stat"><span class="stat-label">${stage}</span><strong>${totals[stage] ?? 0}</strong></div>`)}</section>
<section class="panel" aria-labelledby="term-queue"><div class="panel-head"><h2 id="term-queue">Label sample queue</h2><span>${visible.length} visible</span></div>
<div class="filters"><label>Search records<input type="search" placeholder="Title, team or reference" .value=${s.query} @input=${(e:Event)=>{desk.set({query:value(e)})}} /></label><label>Document family<select aria-label="Document family" .value=${s.filter} @change=${(e:Event)=>{desk.set({filter:value(e)})}}><option value="">All settings</option>${repeat(categories,x=>x,x=>html`<option .value=${x}>${x}</option>`)}</select></label><label>Progress<select aria-label="Progress" .value=${s.stageFilter} @change=${(e:Event)=>desk.set({stageFilter:value(e)})}><option value="">All stages</option>${repeat(stages,stage=>stage,stage=>html`<option .value=${stage}>${stage}</option>`)}</select></label><label>Sort by<select aria-label="Sort by" .value=${s.sort} @change=${(e:Event)=>{desk.set({sort:value(e)})}}><option value="due">Due date</option><option value="title">Title</option><option value="amount">Open label disagreements (high to low)</option><option value="attention">Disagreements first</option></select></label></div>
${s.success?html`<p role="status" class="success">${s.success}</p>`:nothing}
${s.error?html`<p role="alert">${s.error}</p><button type="button" @click=${(e:Event)=>{desk.load()}}>Reload list</button>`:nothing}
${s.loading?html`<p role="status">Loading records…</p>`:nothing}
${!s.loading && !s.error && visible.length===0?html`<p class="empty">No records match. Change the search or category.</p>`:nothing}
<ul class="records">${repeat(visible,row=>row.id,row=>html`<li><div><strong>${row.title}</strong><small>${row.owner} · ${row.context}</small><small class="measurement">Open label disagreements: ${row.amount} · Documents sampled: ${row.target}</small></div><span class="pill">${row.category}</span><span>${row.stage}</span><span>${formatDate(row.due)}</span><button type="button" class="secondary" @click=${(e:Event)=>{desk.edit(row)}} aria-label=${'Edit '+row.title}>Edit</button></li>`)}</ul></section>`:nothing}
${s.page==='editor'?html`<div class="inner"><a href="#board">← Back to samples</a><p class="eyebrow">RECORDS REVIEW / LABEL AGREEMENT / RECORD</p><h1>${s.id?'Edit record':'New record'}</h1><form class="panel form" @submit=${(e:Event)=>{desk.save(e)}}>
<label>Label sample title<input required type="text" maxLength="100" .value=${s.draft.title} @input=${(e:Event)=>{desk.field('title',e)}} /></label><label>Records reviewer<input required type="text" maxLength="80" .value=${s.draft.owner} @input=${(e:Event)=>{desk.field('owner',e)}} /></label><label>Document family<select aria-label="Document family" .value=${s.draft.category} @change=${(e:Event)=>{desk.field('category',e)}}>${repeat(categories,x=>x,x=>html`<option .value=${x}>${x}</option>`)}</select></label><label>Stage<select aria-label="Stage" .value=${s.draft.stage} @change=${(e:Event)=>{desk.field('stage',e)}}>${repeat(stages,x=>x,x=>html`<option .value=${x}>${x}</option>`)}</select></label><label>Sample reference<input required type="text" maxLength="100" .value=${s.draft.context} @input=${(e:Event)=>{desk.field('context',e)}} /></label><label>Open label disagreements<input type="number" required min="0" max="120" step="1" .value=${s.draft.amount??''} @input=${(e:Event)=>desk.field('amount',e)} /></label><label>Documents sampled<input type="number" required min="1" max="120" step="1" .value=${s.draft.target??''} @input=${(e:Event)=>desk.field('target',e)} /></label><label>Due date<input required type="date"  .value=${s.draft.due} @input=${(e:Event)=>{desk.field('due',e)}} /></label>
<label class="wide">Label sample evidence and next step<textarea required maxLength="500" rows="3" .value=${s.draft.notes} @input=${(e:Event)=>{desk.field('notes',e)}}></textarea></label><p class="wide help">Resolve every open label disagreement before agreeing this sample.</p>
${s.error?html`<p role="alert" class="wide">${s.error}</p>`:nothing}
<div class="wide form-actions"><button type="submit" .disabled=${s.saving}>${s.saving?'Saving…':'Save record'}</button><a href="#board">Cancel</a></div></form></div>`:nothing}
${s.page==='guide'?html`<div class="inner"><p class="eyebrow">RECORDS REVIEW / LABEL AGREEMENT / PLAYBOOK</p><h1>Compare labels with the agreed reference set</h1><article class="panel guide"><h2>Review checklist</h2><p>Use fictional records and a fixed list of expected labels. Record where suggested labels differ and note how the reviewer resolved them.</p><h2>Before closing a record</h2><p>Agree the sample only when there are no unresolved disagreements. This desk does not classify live documents.</p><a href="https://interoperable-europe.ec.europa.eu/interoperable-europe/news/ai-toolbox-support-public-administrations-adopting-ai">Read the official background</a></article></div>`:nothing}
${s.page==='evidence'?html`
<div class="inner"><p class="eyebrow">RECORDS REVIEW / LABEL AGREEMENT / COMPLETED WORK</p><h1>Agreed samples</h1>
<p class="lead">Review completed records and download the supporting notes.</p>
<button type="button" class="export" @click=${()=>desk.downloadEvidence()} ?disabled=${!totals[stages[2]]}>Download evidence CSV</button>
<div class="evidence-grid">
${s.loading?html`<p role="status">Loading evidence…</p>`:nothing}
${s.error?html`<p role="alert">Evidence could not load. Return to the queue and reload the list.</p>`:nothing}
${!s.loading && !s.error && !visible.some(row=>row.stage===stages[2])?html`<p>No closed records to show yet.</p>`:nothing}
${repeat(visible.filter(r=>r.stage===stages[2]),r=>r.id,row=>html`<article class="panel"><h2>${row.title}</h2><small>${row.owner} · ${row.context}</small><p>${row.notes}</p><button class="secondary" @click=${()=>desk.edit(row)}>Review record</button></article>`)}
</div><p><a href="#board">Back to samples</a></p></div>`:nothing}
</main><footer class="wrap footer">Document Label Agreement <span>·</span> Sample workspace</footer>`
 }
}
customElements.define('label-agreement-desk',LabelAgreementDesk)
document.getElementById('app')!.append(document.createElement('label-agreement-desk'))
