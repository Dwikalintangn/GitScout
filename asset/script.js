// Dark mode toggle
const darkModeToggle = document.getElementById("dark-mode-toggle");
const themeIcon = document.getElementById("theme-icon");
const htmlElement = document.documentElement;


const isDarkMode =
  localStorage.getItem("darkMode") === "true" ||
  (!localStorage.getItem("darkMode") &&
    window.matchMedia("(prefers-color-scheme: dark)").matches);

if (isDarkMode) {
  htmlElement.classList.add("dark");
  themeIcon.textContent = "☀️";
}

darkModeToggle.addEventListener("click", () => {
  htmlElement.classList.toggle("dark");
  const isDark = htmlElement.classList.contains("dark");
  localStorage.setItem("darkMode", isDark);
  themeIcon.textContent = isDark ? "☀️" : "🌙";
});

// Search functionality
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const userProfile = document.getElementById("userProfile");
const skeleton = document.getElementById("skeleton");
const errorMessage = document.getElementById("errorMessage");

// GitHub API function
async function searchUser(username) {
  if (!username.trim()) {
    showError("Please enter a username");
    return;
  }

  try {
    // Clear previous results and show skeleton
    clearError();
    userProfile.classList.add("hidden");
    skeleton.classList.remove("hidden");

    // Fetch user data from GitHub API
    const response = await fetch(`https://api.github.com/users/${username}`);

    if (!response.ok) {
      skeleton.classList.add("hidden");
      if (response.status === 404) {
        showError("User not found");
      } else {
        showError("Error fetching user data");
      }
      return;
    }

    const userData = await response.json();

    // Hide skeleton and show profile
    skeleton.classList.add("hidden");
    displayUserProfile(userData);
  } catch (error) {
    skeleton.classList.add("hidden");
    showError("Error connecting to GitHub API: " + error.message);
  }
}

// Display user profile information
function displayUserProfile(user) {
  // Profile photo
  document.getElementById("profilePhoto").src = user.avatar_url;
  document.getElementById("profilePhoto").alt = user.login;

  // Name and username
  document.getElementById("userName").textContent = user.name || user.login;
  document.getElementById("userUsername").textContent = `@${user.login}`;

  // Bio
  document.getElementById("userBio").textContent =
    user.bio || "No bio available";

  // Stats
  document.getElementById("repoCount").textContent = user.public_repos || 0;
  document.getElementById("followerCount").textContent = user.followers || 0;
  document.getElementById("followingCount").textContent = user.following || 0;

  // Location
  document.getElementById("userLocation").textContent =
    user.location || "Not specified";

  // Join date
  const joinDate = new Date(user.created_at);
  const formattedDate = joinDate.toLocaleDateString("en-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  document.getElementById(
    "userJoinDate"
  ).textContent = `Joined ${formattedDate}`;

  // GitHub link
  const githubLink = document.getElementById("githubLink");
  githubLink.href = user.html_url;
  githubLink.textContent = `Visit @${user.login} on GitHub`;

  // Fetch top repositories
  fetch(
    `https://api.github.com/users/${user.login}/repos?sort=stars&per_page=6`
  )
    .then((response) => response.json())
    .then((repos) => {
      const repoList = document.getElementById("repoList");
      const reposContainer = document.getElementById("reposContainer");
      repoList.innerHTML = "";

      repos.forEach((repo) => {
        const repoElement = document.createElement("div");
        repoElement.className =
          "bg-gradient-to-br from-blue-50 to-blue-100 dark:from-slate-700 dark:to-slate-600 rounded-xl p-6 hover:shadow-lg transition-all border border-blue-200 dark:border-slate-600";

        const language = repo.language || "Unknown";
        const languageColors = {
          JavaScript: "bg-yellow-300",
          TypeScript: "bg-blue-600",
          Python: "bg-blue-400",
          Java: "bg-red-600",
          CSS: "bg-pink-500",
          HTML: "bg-orange-500",
          React: "bg-blue-400",
          Vue: "bg-green-500",
        };

        const langColor = languageColors[language] || "bg-gray-500";

        repoElement.innerHTML = `
          <div class="mb-3 flex items-start justify-between">
            <h4 class="font-bold text-gray-800 dark:text-white text-lg flex-grow">${
              repo.name
            }</h4>
            <span class="text-2xl ml-2">⭐</span>
          </div>
          <p class="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">${
            repo.description || "No description"
          }</p>
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center gap-2">
              <span class="inline-block w-3 h-3 ${langColor} rounded-full"></span>
              <span class="text-xs font-semibold text-gray-700 dark:text-gray-300">${language}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-sm font-bold text-blue-600 dark:text-blue-400">${
                repo.stargazers_count
              } stars</span>
              <a href="${
                repo.html_url
              }" target="_blank" class="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-semibold">View →</a>
            </div>
          </div>
        `;
        repoList.appendChild(repoElement);
      });

      reposContainer.classList.remove("hidden");
    });

  // Show profile
  userProfile.classList.remove("hidden");
}

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
}

// Clear error message
function clearError() {
  errorMessage.textContent = "";
  errorMessage.classList.add("hidden");
}

// Event listeners
searchBtn.addEventListener("click", () => {
  const username = searchInput.value.trim();
  searchUser(username);
});

searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const username = searchInput.value.trim();
    searchUser(username);
  }
});
