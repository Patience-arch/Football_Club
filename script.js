const players = [
    { name: "Marcus Vance", position: "Goalkeeper" },
    { name: "Diego Silva", position: "Defender" },
    { name: "Liam O'Connor", position: "Defender" },
    { name: "Mateo Kovac", position: "Midfielder" },
    { name: "Julian Brandt", position: "Midfielder" },
    { name: "Kai Sterling", position: "Forward" },
    { name: "Victor Osim", position: "Forward" },
    { name: "Lucas Hernandez", position: "Defender" }
];

const slots = [
    { id: "forward-1", label: "Forward", group: "Forward", marker: "FW" },
    { id: "forward-2", label: "Forward", group: "Forward", marker: "FW" },
    { id: "midfielder-1", label: "Midfielder", group: "Midfielder", marker: "MF" },
    { id: "midfielder-2", label: "Midfielder", group: "Midfielder", marker: "MF" },
    { id: "defender-1", label: "Defender", group: "Defender", marker: "DF" },
    { id: "defender-2", label: "Defender", group: "Defender", marker: "DF" },
    { id: "defender-3", label: "Defender", group: "Defender", marker: "DF" },
    { id: "goalkeeper-1", label: "Goalkeeper", group: "Goalkeeper", marker: "GK" }
];

const playerCards = document.getElementById("playerCards");
const positionFilter = document.getElementById("positionFilter");
const formation = document.getElementById("formation");
const lineupStatus = document.getElementById("lineupStatus");

if (playerCards && positionFilter && formation && lineupStatus) {
    const assignments = Object.fromEntries(slots.map(slot => [slot.id, ""]));

    function initials(name) {
        return name.split(" ").map(part => part[0]).join("").replace("'", "").slice(0, 2).toUpperCase();
    }

    function renderCards() {
        const selectedPosition = positionFilter.value;
        const assignedPlayers = new Set(Object.values(assignments).filter(Boolean));
        const visiblePlayers = players.filter(player =>
            selectedPosition === "all" || player.position === selectedPosition
        );

        playerCards.innerHTML = visiblePlayers.map(player => {
            const inLineup = assignedPlayers.has(player.name);
            return `
                <article class="player-card">
                    <div class="player-avatar" aria-hidden="true">${initials(player.name)}</div>
                    <div class="player-info">
                        <strong>${player.name}</strong>
                        <span class="player-role">${player.position}${inLineup ? " · In lineup" : ""}</span>
                    </div>
                </article>
            `;
        }).join("");
    }

    function renderFormation() {
        const assignedPlayers = new Set(Object.values(assignments).filter(Boolean));
        const rows = [
            slots.filter(slot => slot.group === "Forward"),
            slots.filter(slot => slot.group === "Midfielder"),
            slots.filter(slot => slot.group === "Defender"),
            slots.filter(slot => slot.group === "Goalkeeper")
        ];

        formation.innerHTML = rows.map(row => `
            <div class="formation-row">
                ${row.map(slot => {
                    const choices = players.filter(player => player.position === slot.group);
                    const options = choices.map(player => {
                        const selected = assignments[slot.id] === player.name;
                        const usedElsewhere = assignedPlayers.has(player.name) && !selected;
                        return `<option value="${player.name}" ${selected ? "selected" : ""} ${usedElsewhere ? "disabled" : ""}>${player.name}</option>`;
                    }).join("");

                    return `
                        <div class="formation-slot">
                            <span class="slot-marker" aria-hidden="true">${slot.marker}</span>
                            <label for="${slot.id}">${slot.label}</label>
                            <select id="${slot.id}" data-slot="${slot.id}" aria-label="Choose ${slot.label.toLowerCase()}">
                                <option value="">Choose player</option>
                                ${options}
                            </select>
                        </div>
                    `;
                }).join("")}
            </div>
        `).join("");

        lineupStatus.textContent = `${assignedPlayers.size} of ${slots.length} lineup slots filled`;
        formation.querySelectorAll("select").forEach(select => {
            select.addEventListener("change", event => {
                assignments[event.target.dataset.slot] = event.target.value;
                renderFormation();
                renderCards();
            });
        });
    }

    positionFilter.addEventListener("change", renderCards);
    renderCards();
    renderFormation();
}

const membershipForm = document.getElementById("membershipForm");
if (membershipForm) {
    membershipForm.addEventListener("submit", event => {
        event.preventDefault();
        document.getElementById("message").textContent = "Thanks for your interest in Apex FC!";
        membershipForm.reset();
    });
}
