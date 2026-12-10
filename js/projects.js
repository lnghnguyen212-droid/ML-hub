const $=s=>document.querySelector(s);let selected=0;function show(i){selected=i;const p=projects[i];$('#project-id').textContent='DA'+(i+1);$('#project-title').textContent=p.name;$('#project-desc').textContent=p.desc;$('#project-tags').replaceChildren(...p.tags.map(t=>{const s=document.createElement('span');s.textContent=t;return s}));$('#link-status').textContent=p.url?'':'Chưa cấu hình đường dẫn ứng dụng.';$('#launch').disabled=!p.url;$('#launch').style.opacity=p.url?1:.5;}
projects.forEach((p,i)=>{const a=document.createElement('a');a.className='card';a.href='#detail';a.innerHTML=`<span class="symbol">${p.icon}</span><small>DA${i+1}</small><strong>${p.name}</strong><span>Khám phá →</span>`;a.onclick=()=>show(i);$('#cards').append(a);const o=document.createElement('option');o.value=i;o.textContent=p.name;$('#choose').append(o)});
$('#launch').onclick = () => {
    const url = projects[selected].url;

    if (!url) return;

    if (selected === 0 || selected === 1 || selected === 3) {
        window.open(
            url.replace(/\/$/, '') + '/sso/start',
            '_blank',
            'noopener,noreferrer'
        );
    } else {
        window.open(
            url,
            '_blank',
            'noopener,noreferrer'
        );
    }
};