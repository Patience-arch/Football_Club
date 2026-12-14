const SUPABASE_URL =
    "https://qkhwiokqffavrigjfzvq.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_cuNuikGdcxpNqeIYOtSUXw_39hOEw5a";

const supabaseClient = window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;
const players = [
    { name: "Marcus Vance", number: 1, position: "Goalkeeper" },
    { name: "Theo Grant", number: 13, position: "Goalkeeper" },
    { name: "Elliot Shaw", number: 22, position: "Goalkeeper" },
    { name: "Diego Silva", number: 2, position: "Defender" },
    { name: "Liam O'Connor", number: 3, position: "Defender" },
    { name: "Lucas Hernandez", number: 4, position: "Defender" },
    { name: "Noah Bennett", number: 5, position: "Defender" },
    { name: "Amir Haddad", number: 12, position: "Defender" },
    { name: "Rafael Costa", number: 15, position: "Defender" },
    { name: "Benji Cole", number: 21, position: "Defender" },
    { name: "Mateo Kovac", number: 6, position: "Midfielder" },
    { name: "Julian Brandt", number: 8, position: "Midfielder" },
    { name: "Isaac Morgan", number: 10, position: "Midfielder" },
    { name: "Sami Okafor", number: 14, position: "Midfielder" },
    { name: "Oliver Reed", number: 16, position: "Midfielder" },
    { name: "Enzo Martin", number: 18, position: "Midfielder" },
    { name: "Kai Sterling", number: 7, position: "Forward" },
    { name: "Victor Osim", number: 9, position: "Forward" },
    { name: "Jude Parker", number: 11, position: "Forward" },
    { name: "Andre Santos", number: 17, position: "Forward" },
    { name: "Milan Petrov", number: 19, position: "Forward" },
    { name: "Tariq Lewis", number: 20, position: "Forward" }
];

const formationPresets = {
    "4-3-3": { defenders: 4, midfielders: 3, forwards: 3 },
    "4-4-2": { defenders: 4, midfielders: 4, forwards: 2 },
    "4-2-3-1": { defenders: 4, midfielders: 5, forwards: 1 },
    "3-5-2": { defenders: 3, midfielders: 5, forwards: 2 },
    "3-4-3": { defenders: 3, midfielders: 4, forwards: 3 },
    "5-3-2": { defenders: 5, midfielders: 3, forwards: 2 },
    "2-2-3-1": { defenders: 3, midfielders: 4, forwards: 2 }
};

function createFormationSlots(preset) {
    const groups = [
        { key: "forwards", label: "Forward", marker: "FW" },
        { key: "midfielders", label: "Midfielder", marker: "MF" },
        { key: "defenders", label: "Defender", marker: "DF" },
        { key: "goalkeeper", label: "Goalkeeper", marker: "GK", count: 1 }
    ];
    return groups.flatMap(group => Array.from({ length: group.count || preset[group.key] }, (_, index) => ({
        id: `${group.label.toLowerCase()}-${index + 1}`,
        label: group.label,
        group: group.label,
        marker: group.marker
    })));
}

function escapeSvgText(value) {
    return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[character]));
}

function jerseyImage(player) {
    const goalkeeper = player.position === "Goalkeeper";
    const shirt = goalkeeper ? "#783fc0" : "#69c8e7";
    const name = escapeSvgText(player.name.toUpperCase());
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><rect width="120" height="140" rx="12" fill="#e9eff2"/><path d="M38 19 19 29 6 52l17 10 8-12v70h58V50l8 12 17-10-13-23-19-10-12 10H50z" fill="${shirt}" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M50 19q10 18 20 0" fill="none" stroke="#fff" stroke-width="4"/><path d="M31 51v69M89 51v69" stroke="#111827" stroke-width="5"/><path d="M35 48v72M85 48v72" stroke="#fff" stroke-width="2"/><text x="60" y="58" text-anchor="middle" fill="#111827" font-family="Arial,sans-serif" font-size="${player.name.length > 12 ? 7 : 9}" font-weight="700">${name}</text><text x="60" y="102" text-anchor="middle" fill="#fff" stroke="#111827" stroke-width="1.5" paint-order="stroke" font-family="Arial,sans-serif" font-size="35" font-weight="700">${player.number}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const playerCards = document.getElementById("playerCards");
const positionFilter = document.getElementById("positionFilter");
const formation = document.getElementById("formation");
const formationSelect = document.getElementById("formationSelect");
const lineupStatus = document.getElementById("lineupStatus");

if (playerCards && positionFilter && formation && formationSelect && lineupStatus) {
    let slots = createFormationSlots(formationPresets[formationSelect.value]);
    const assignments = Object.fromEntries(slots.map(slot => [slot.id, ""]));

    function renderCards() {
        const assignedPlayers = new Set(Object.values(assignments).filter(Boolean));
        const visiblePlayers = players.filter(player => positionFilter.value === "all" || player.position === positionFilter.value);
        playerCards.innerHTML = visiblePlayers.map(player => {
            const profileUrl = `players.html?name=${encodeURIComponent(player.name)}`;
            return `<a class="player-card-link" href="${profileUrl}"><article class="player-card"><img class="player-portrait" src="${jerseyImage(player)}" alt="${player.position} jersey back for ${player.name}, number ${player.number}"><div class="player-info"><span class="player-number">SQUAD NO. ${player.number}</span><strong>${player.name}</strong><span class="player-role">${player.position}${assignedPlayers.has(player.name) ? " · In lineup" : ""}</span></div></article></a>`;
        }).join("");
    }

    function renderFormation() {
        const assignedPlayers = new Set(Object.values(assignments).filter(Boolean));
        const rows = ["Forward", "Midfielder", "Defender", "Goalkeeper"].map(group =>
            slots.filter(slot => slot.group === group)
        );
        formation.innerHTML = rows.map(row => `<div class="formation-row">${row.map(slot => {
            const choices = players.filter(player => player.position === slot.group);
            const options = choices.map(player => {
                const selected = assignments[slot.id] === player.name;
                const usedElsewhere = assignedPlayers.has(player.name) && !selected;
                return `<option value="${player.name}" ${selected ? "selected" : ""} ${usedElsewhere ? "disabled" : ""}>#${player.number} ${player.name}</option>`;
            }).join("");
            return `<div class="formation-slot"><span class="slot-marker" aria-hidden="true">${slot.marker}</span><label for="${slot.id}">${slot.label}</label><select id="${slot.id}" data-slot="${slot.id}" aria-label="Choose ${slot.label.toLowerCase()}"><option value="">Choose player</option>${options}</select></div>`;
        }).join("")}</div>`).join("");
        lineupStatus.textContent = `${assignedPlayers.size} of ${slots.length} lineup slots filled`;
        formation.querySelectorAll("select").forEach(select => select.addEventListener("change", event => {
            assignments[event.target.dataset.slot] = event.target.value;
            renderFormation();
            renderCards();
        }));
    }

    formationSelect.addEventListener("change", () => {
        slots = createFormationSlots(formationPresets[formationSelect.value]);
        const nextAssignments = Object.fromEntries(slots.map(slot => [slot.id, assignments[slot.id] || ""]));
        Object.keys(assignments).forEach(slotId => delete assignments[slotId]);
        Object.assign(assignments, nextAssignments);
        renderFormation();
        renderCards();
    });

    positionFilter.addEventListener("change", renderCards);
    renderCards();
    renderFormation();
}

const playerName = document.getElementById("playerName");
if (playerName) {
    const playerPosition = document.getElementById("playerPosition");
    const playerBio = document.getElementById("playerBio");
    const profileKit = document.getElementById("profileKit");
    const requestedName = new URLSearchParams(window.location.search).get("name");
    const player = players.find(item => item.name === requestedName);
    if (player) {
        playerName.textContent = player.name;
        playerPosition.textContent = `${player.position} · Squad number ${player.number}`;
        if (playerBio) playerBio.textContent = `${player.name} wears the ${player.position.toLowerCase()} shirt for Apex FC. Part of a 22-player first team united by hard work, ambition and pride in the badge.`;
        if (profileKit) profileKit.style.backgroundImage = `url("${jerseyImage(player)}")`;
        document.title = `Apex FC | ${player.name}`;
    } else {
        playerName.textContent = "Player not found";
        if (playerPosition) playerPosition.textContent = "Apex FC · First team";
        if (playerBio) playerBio.textContent = "Choose a player from the squad page to explore their profile.";
    }
}

// Membership registration using Supabase
const membershipForm = document.getElementById("membershipForm");

if (membershipForm) {
    membershipForm.addEventListener("submit", async event => {
        event.preventDefault();

        const member = {
            full_name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            membership_type: document.getElementById("membershipType").value
        };

        const message = document.getElementById("message");

        if (!supabaseClient) {
            message.textContent = "Registration service is unavailable. Please try again later.";
            return;
        }

        message.textContent = "Submitting your registration...";

        try {
        const { error } = await supabaseClient
    .from("memberships")
    .insert([member]);

            if (error) {
                throw error;
            }

            message.textContent =
                `Thank you, ${member.full_name}! Your ${member.membership_type} registration was successful.`;

            membershipForm.reset();

        } catch (error) {
            console.error("Registration error:", error);

            message.textContent =
                "Registration failed. Please try again.";
        }
    });
}
