let workouts = JSON.parse(localStorage.getItem('snj_v_final')) || [];

window.onload = () => refreshUI();

function toggleAddModal() {
    const m = document.getElementById('add-modal');
    m.style.display = (m.style.display === 'flex') ? 'none' : 'flex';
}

function extractID(url) {
    if(url.includes("v=")) return url.split("v=")[1].split("&")[0];
    if(url.includes("youtu.be/")) return url.split("youtu.be/")[1].split("?")[0];
    if(url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
    return url.trim();
}

function addNewWorkout() {
    const name = document.getElementById('inp-name').value;
    const link = document.getElementById('inp-link').value;
    const folder = document.getElementById('inp-folder').value || 'Общее';
    const vid = extractID(link);

    if(!name || !vid) return alert("Заполни поля!");

    workouts.unshift({ id: Date.now(), name, vid, folder, desc: document.getElementById('inp-desc').value });
    localStorage.setItem('snj_v_final', JSON.stringify(workouts));
    location.reload();
}

function refreshUI() {
    const folderList = document.getElementById('folder-list');
    const cats = ['all', ...new Set(workouts.map(w => w.folder))];
    folderList.innerHTML = cats.map(c => `
        <button class="chip ${c==='all'?'active':''}" onclick="filterCategory('${c}', this)">${c.toUpperCase()}</button>
    `).join('');
    renderWorkouts('all');
}

function renderWorkouts(filter) {
    const grid = document.getElementById('main-grid');
    const list = filter === 'all' ? workouts : workouts.filter(w => w.folder === filter);
    grid.innerHTML = list.map(w => `
        <div class="card" onclick="openSheet('${w.name}', '${w.desc}', '${w.vid}', ${w.id})">
            <div class="card-img" style="background-image:url('https://img.youtube.com/vi/${w.vid}/mqdefault.jpg')"></div>
            <div class="card-info"><h3>${w.name}</h3><p style="color:var(--accent); font-size:11px;">${w.folder}</p></div>
        </div>
    `).join('');
}

function filterCategory(cat, btn) {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    renderWorkouts(cat);
}

function deleteWorkout(id) {
    if(confirm('Удалить тренировку?')) {
        workouts = workouts.filter(w => w.id !== id);
        localStorage.setItem('snj_v_final', JSON.stringify(workouts));
        location.reload();
    }
}

// ФУНКЦИИ ИЗ КРИТЕРИЕВ
function openSheet(title, desc, vid, id) {
    const content = document.getElementById('video-content');
    content.innerHTML = `
        <div class="video-container">
            <iframe 
                src="https://www.youtube.com/embed/${vid}?autoplay=1&modestbranding=1&rel=0" 
                allow="autoplay; encrypted-media" 
                allowfullscreen>
            </iframe>
        </div>
        <div class="sheet-info" style="margin-bottom: 20px;">
            <h2 style="font-family:'Oswald'; text-transform:uppercase; color:var(--accent); font-size: 24px;">${title}</h2>
            <p style="color:#888; font-size:14px; line-height:1.5; margin-top: 5px;">${desc || 'Нет описания для этой тренировки'}</p>
        </div>
        <div class="sheet-actions">
            <button class="close-btn" onclick="closeSheet()" style="background:var(--accent); color:#000; padding: 16px; border-radius: 12px; font-weight: 800; border: none; font-family: 'Oswald'; cursor:pointer;">ГОТОВО / ЗАКРЫТЬ</button>
            <button onclick="deleteWorkout(${id})" style="background:none; border:none; color:#555; font-size:12px; text-decoration:underline; cursor:pointer;">Удалить тренировку</button>
        </div>
    `;

    const sheet = document.getElementById('sheet');
    const overlay = document.getElementById('overlay');
    sheet.classList.add('active');
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeSheet() {
    const sheet = document.getElementById('sheet');
    const overlay = document.getElementById('overlay');
    sheet.classList.remove('active');
    overlay.style.display = 'none';
    document.getElementById('video-content').innerHTML = "";
    document.body.style.overflow = 'auto';
}