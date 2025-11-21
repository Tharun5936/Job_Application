12// ---------- Local Storage Helpers ----------
const STORAGE_KEY = "job_applications";

function loadApplications() {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : [];
  } catch (err) {
    console.error("Error reading from localStorage:", err);
    return [];
  }
}

function saveApplications(apps) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
  } catch (err) {
    console.error("Error writing to localStorage:", err);
  }
}

// ---------- DOM Elements ----------
const applyPage = document.getElementById("apply-page");
const applicationsPage = document.getElementById("applications-page");
const navApply = document.getElementById("nav-apply");
const navApplications = document.getElementById("nav-applications");

const form = document.getElementById("application-form");
const successMessageEl = document.getElementById("success-message");

const errorEls = {
  name: document.getElementById("error-name"),
  email: document.getElementById("error-email"),
  phone: document.getElementById("error-phone"),
  experience: document.getElementById("error-experience"),
  resume: document.getElementById("error-resume"),
};

const applicationsTbody = document.getElementById("applications-tbody");
const emptyStateEl = document.getElementById("empty-state");
const searchNameInput = document.getElementById("search-name");
const filterExperienceSelect = document.getElementById("filter-experience");

// ---------- Routing ----------
function setActiveNav(page) {
  if (page === "apply") {
    navApply.classList.add("nav-btn--active");
    navApplications.classList.remove("nav-btn--active");
  } else {
    navApply.classList.remove("nav-btn--active");
    navApplications.classList.add("nav-btn--active");
  }
}

function showPage(page) {
  if (page === "apply") {
    applyPage.classList.remove("hidden");
    applicationsPage.classList.add("hidden");
  } else {
    applyPage.classList.add("hidden");
    applicationsPage.classList.remove("hidden");
    renderApplications(); // refresh list whenever we open applications
  }
  setActiveNav(page);
}

navApply.addEventListener("click", () => showPage("apply"));
navApplications.addEventListener("click", () => showPage("applications"));

// ---------- Validation ----------
function clearErrors() {
  Object.values(errorEls).forEach((el) => (el.textContent = ""));
}

function validateForm() {
  clearErrors();
  let isValid = true;

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const experience = document.getElementById("experience").value;
  const resumeInput = document.getElementById("resume");
  const resumeFile = resumeInput.files[0];

  // Name
  if (!name) {
    errorEls.name.textContent = "Name is required.";
    isValid = false;
  }

  // Email
  if (!email) {
    errorEls.email.textContent = "Email is required.";
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorEls.email.textContent = "Please enter a valid email address.";
    isValid = false;
  }

  // Phone
  if (!phone) {
    errorEls.phone.textContent = "Phone number is required.";
    isValid = false;
  } else if (!/^\d{10}$/.test(phone)) {
    errorEls.phone.textContent = "Enter a valid 10-digit phone number.";
    isValid = false;
  }

  // Experience
  if (!experience) {
    errorEls.experience.textContent = "Select your experience.";
    isValid = false;
  }

  // Resume
  if (!resumeFile) {
    errorEls.resume.textContent = "Please upload your resume (PDF).";
    isValid = false;
  } else if (resumeFile.type !== "application/pdf") {
    errorEls.resume.textContent = "Only PDF files are allowed.";
    isValid = false;
  }

  if (!isValid) return null;

  // Build application object
  const application = {
    id: Date.now(),
    name,
    email,
    phone,
    experience: Number(experience),
    resumeName: resumeFile.name,
    createdAt: new Date().toISOString(),
  };

  return application;
}

// ---------- Mock API Call ----------
async function sendToMockAPI(application) {
  try {
    await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(application),
    });
    // Not using the response in this mini project
  } catch (err) {
    console.warn("Mock API call failed (possibly offline):", err);
  }
}

// ---------- Form Submit ----------
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  successMessageEl.textContent = "";

  const application = validateForm();
  if (!application) return;

  // Save to localStorage
  const apps = loadApplications();
  apps.push(application);
  saveApplications(apps);

  // Send to mock API (async, no need to wait)
  sendToMockAPI(application);

  // Feedback to user
  successMessageEl.textContent = "Application submitted successfully!";
  form.reset();

  // Clear success message after a few seconds
  setTimeout(() => {
    successMessageEl.textContent = "";
  }, 3000);
});

// ---------- Applications List + Search + Filter ----------
function renderApplications() {
  const apps = loadApplications();
  const searchName = searchNameInput.value.trim().toLowerCase();
  const filterExp = filterExperienceSelect.value;

  let filtered = apps.filter((app) => {
    const matchesName = app.name.toLowerCase().includes(searchName);

    let matchesExp = true;
    if (filterExp !== "") {
      matchesExp = app.experience >= Number(filterExp);
    }

    return matchesName && matchesExp;
  });

  applicationsTbody.innerHTML = "";

  if (filtered.length === 0) {
    emptyStateEl.classList.remove("hidden");
    return;
  } else {
    emptyStateEl.classList.add("hidden");
  }

  filtered.forEach((app) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = app.name;

    const contactTd = document.createElement("td");
    contactTd.innerHTML = `
      <div>${app.email}</div>
      <div style="font-size:0.8rem;color:#9ca3af;">${app.phone}</div>
    `;

    const expTd = document.createElement("td");
    expTd.innerHTML = `<span class="tag">${app.experience} yrs</span>`;

    const resumeTd = document.createElement("td");
    resumeTd.textContent = app.resumeName || "Not uploaded";

    tr.appendChild(nameTd);
    tr.appendChild(contactTd);
    tr.appendChild(expTd);
    tr.appendChild(resumeTd);

    applicationsTbody.appendChild(tr);
  });
}

// Re-render on search or filter change
searchNameInput.addEventListener("input", renderApplications);
filterExperienceSelect.addEventListener("change", renderApplications);

// ---------- Initial Load ----------
showPage("apply");    // default page
renderApplications(); // prepare applications page in case user switches





