const $=s=>document.querySelector(s);let selected=0;function show(i){selected=i;const p=projects[i];$('#project-id').textContent='DA'+(i+1);$('#project-title').textContent=p.name;$('#project-desc').textContent=p.desc;$('#project-tags').replaceChildren(...p.tags.map(t=>{const s=document.createElement('span');s.textContent=t;return s}));}
projects.forEach((p,i)=>{const a=document.createElement('a');a.className='card';a.href='#detail';a.innerHTML=`<span class="symbol">${p.icon}</span><small>DA${i+1}</small><strong>${p.name}</strong><span>Khám phá →</span>`;a.onclick=()=>show(i);$('#cards').append(a);const o=document.createElement('option');o.value=i;o.textContent=p.name;$('#choose').append(o)});

$('#launch').onclick = () => {
    $('#choose').value = String(selected);
    preview();
    location.hash = 'playground';
};
