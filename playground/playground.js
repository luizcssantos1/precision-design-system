const root = document.documentElement;
const byId = (id) => document.getElementById(id);
const swatches = byId('swatches');
const roles = ['bg-canvas','bg-surface','bg-elevated','bg-hover','accent-primary','accent-text','status-success','status-warning','status-danger','status-info'];
function renderSwatches(){
  const style = getComputedStyle(root);
  swatches.replaceChildren(...roles.map(role=>{
    const wrap=document.createElement('div'); wrap.className='swatch';
    const sample=document.createElement('div'); sample.className='swatch-sample'; sample.style.background=style.getPropertyValue('--'+role).trim(); sample.setAttribute('aria-hidden','true');
    const title=document.createElement('span'); title.className='text-xs text-secondary'; title.textContent=role;
    const code=document.createElement('code'); code.textContent=style.getPropertyValue('--'+role).trim();
    wrap.append(sample,title,code); return wrap;
  }));
}
for (const name of ['theme','accent','density']) byId(name).addEventListener('change', e=>{root.dataset[name]=e.target.value;renderSwatches();});
for(const id of ['primary','secondary','ghost','danger']) byId(id).addEventListener('click',()=>{byId('button-feedback').textContent='Ação demonstrativa: '+byId(id).textContent+'. Nenhum dado foi alterado.';});
function renderState(){
  const target=byId('state-content');
  const state=byId('state').value;
  target.replaceChildren();
  const message=document.createElement('div');
  message.className=state==='error'?'feedback feedback--error':'feedback';
  message.textContent={ready:'3 registros carregados.',loading:'Carregando registros…',empty:'Nenhum registro. Crie seu primeiro item.',error:'Não foi possível carregar os registros.'}[state];
  target.setAttribute('aria-busy',String(state==='loading'));
  target.append(message);
  if(state==='loading') for(let i=0;i<3;i++){const line=document.createElement('span');line.className='skeleton';line.setAttribute('aria-hidden','true');target.append(line);}
  if(state==='empty'||state==='error'){
    const action=document.createElement('button');action.type='button';action.className='button button--primary';action.textContent=state==='empty'?'Criar exemplo':'Tentar novamente';
    action.addEventListener('click',()=>{byId('state').value='ready';renderState();byId('state').focus();});target.append(action);
  }
}
byId('state').addEventListener('change',renderState);
renderSwatches();renderState();
