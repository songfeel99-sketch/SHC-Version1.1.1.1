// =========================================================
// Google Apps Script Web App URL របស់អ្នក
// =========================================================
const scriptURL = 'https://script.google.com/macros/s/AKfycbwK3ve0lozZN4x0J6c6Wl1Bd8M16oETiOc5Brb_rqg7mtk7ha05ihgSLjh_g3pALL4BHg/exec';

// បញ្ជីឈ្មោះគ្រូបន្ទុកថ្នាក់ទាំង ៧
const teachers = [
    "សំអាត ស៊ីអា",
    "ដួង សុជាតា",
    "នៃ វិច្ឆិកា",
    "គីម រីដា",
    "ជា ប៊ុនរិន",
    "ឈាង សុភី",
    "Van Sabut"
];

// ទិន្នន័យសិស្សតាមថ្នាក់ (Store in memory)
let schoolData = {};
teachers.forEach(t => schoolData[t] = []);

let currentTeacher = teachers[0];

// DOM Elements
const tabsContainer = document.getElementById('tabsContainer');
const currentTeacherTitle = document.getElementById('currentTeacherTitle');
const studentCount = document.getElementById('studentCount');
const studentTableBody = document.getElementById('studentTableBody');
const studentForm = document.getElementById('studentForm');

// បង្កើត Tabs សម្រាប់គ្រូនីមួយៗ
function renderTabs() {
    tabsContainer.innerHTML = '';
    teachers.forEach(teacher => {
        const btn = document.createElement('button');
        btn.className = `tab-btn ${teacher === currentTeacher ? 'active' : ''}`;
        btn.textContent = `ថ្នាក់គ្រូ ${teacher}`;
        btn.onclick = () => {
            currentTeacher = teacher;
            renderTabs();
            renderStudents();
        };
        tabsContainer.appendChild(btn);
    });
}

// បង្ហាញបញ្ជីឈ្មោះសិស្សក្នុងថ្នាក់បច្ចុប្បន្ន
function renderStudents() {
    currentTeacherTitle.textContent = `ថ្នាក់បន្ទុកដោយលោក/អ្នកគ្រូ៖ ${currentTeacher}`;
    const list = schoolData[currentTeacher] || [];
    studentCount.textContent = list.length;

    studentTableBody.innerHTML = '';

    if (list.length === 0) {
        studentTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center" style="color: #666; padding: 20px;">
                    មិនទាន់មានទិន្នន័យសិស្សនៅឡើយទេ
                </td>
            </tr>
        `;
        return;
    }

    list.forEach((student, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="text-center">${index + 1}</td>
            <td><strong>${student.name}</strong></td>
            <td class="text-center">${student.gender}</td>
            <td class="text-center">${student.dob}</td>
            <td class="text-center">
                <button class="btn-delete" onclick="deleteStudent(${index})">លុប</button>
            </td>
        `;
        studentTableBody.appendChild(tr);
    });
}

// =========================================================
// បន្ថែមសិស្សថ្មី និងបញ្ជូនទៅ Google Sheet ដោយស្វ័យប្រវត្តិ
// =========================================================
studentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('studentName').value;
    const gender = document.getElementById('studentGender').value;
    const dob = document.getElementById('studentDob').value;

    // បង្កើត Object ទិន្នន័យ
    const studentData = {
        teacher: currentTeacher,
        name: name,
        gender: gender,
        dob: dob
    };

    // 1. បង្ហាញនៅលើ UI Website ភ្លាមៗ
    schoolData[currentTeacher].push({ name, gender, dob });
    renderStudents();
    studentForm.reset();

    // 2. បញ្ជូនទិន្នន័យទៅ Google Sheet តាម API
    fetch(scriptURL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(studentData)
    })
    .then(() => {
        console.log('បានបញ្ជូនទៅ Google Sheet រួចរាល់!');
    })
    .catch(error => {
        console.error('មានបញ្ហាក្នុងការបញ្ជូន៖', error);
    });
});

// លុបសិស្ស
function deleteStudent(index) {
    if (confirm('តើអ្នកពិតជាចង់លុបឈ្មោះសិស្សនេះមែនទេ?')) {
        schoolData[currentTeacher].splice(index, 1);
        renderStudents();
    }
}

// Initialize Page
renderTabs();
renderStudents();
