
const screens = document.querySelectorAll(".screen");

function showScreen(id) {
    screens.forEach(function(screen) {
        screen.classList.remove("active");
    });

    const target = document.getElementById(id);

    if (target) {
        target.classList.add("active");
    }
}

// HOME
document.querySelector("#enterButton").addEventListener("click", function() {
    showScreen("room");
});

// FIRST DOOR
document.querySelector("#doorButton").addEventListener("click", function() {
    showScreen("puzzle");
});

document.querySelector("#backButton").addEventListener("click", function() {
    showScreen("home");
});

// FIRST PUZZLE
const answerInput = document.querySelector("#answerInput");
const result = document.querySelector("#result");

document.querySelector("#checkButton").addEventListener("click", function() {
    if (answerInput.value.trim().toLowerCase() === "keyboard") {
        result.textContent = "ACCESS GRANTED.";
        result.style.color = "#64e6c2";

        setTimeout(function() {
            showScreen("hiddenRoom");
        }, 1200);
    } else {
        result.textContent = "WRONG ANSWER. TRY AGAIN.";
        result.style.color = "#ff5555";
    }
});

// FIVE DOORS
const answers = [
    "clock",
    "footsteps",
    "cold",
    "echo",
    "shadow"
];

const challengeIds = [
    "challenge1",
    "challenge2",
    "challenge3",
    "challenge4",
    "challenge5"
];

const secretDoors = document.querySelectorAll(".secret-door");
const completedDoors = new Set();

secretDoors.forEach(function(door, index) {
    door.addEventListener("click", function() {
        showScreen(challengeIds[index]);
    });
});

// CHALLENGE CHECKING
document.querySelectorAll(".challenge").forEach(function(challenge, index) {
    const input = challenge.querySelector(".answer");
    const button = challenge.querySelector(".unlock");
    const message = challenge.querySelector(".result");
    const returnButton = challenge.querySelector(".returnButton");

    button.addEventListener("click", function() {
        const answer = input.value.trim().toLowerCase();

        if (answer === answers[index]) {
            message.textContent = "ACCESS GRANTED.";
            message.style.color = "#64e6c2";

            completedDoors.add(index);
            secretDoors[index].classList.add("completed");
            secretDoors[index].textContent = "✓";

            setTimeout(function() {
                if (completedDoors.size === 5) {
                    showScreen("finalRoom");
                } else {
                    showScreen("hiddenRoom");
                }
            }, 1200);

        } else {
            message.textContent = "WRONG ANSWER. TRY AGAIN.";
            message.style.color = "#ff5555";
        }
    });

    returnButton.addEventListener("click", function() {
        showScreen("hiddenRoom");
    });

    input.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            button.click();
        }
    });
});

// SIXTH SECRET DOOR
const finalAnswer = document.querySelector("#finalAnswer");
const finalResult = document.querySelector("#finalResult");

document.querySelector("#finalCheck").addEventListener("click", function() {
    if (finalAnswer.value.trim() === "0606") {
        finalResult.textContent = "SECRET ACCESS GRANTED.";
        finalResult.style.color = "#64e6c2";

        setTimeout(function() {
            showScreen("secretEnding");
        }, 1500);
    } else {
        finalResult.textContent = "THE DOOR REMAINS CLOSED.";
        finalResult.style.color = "#ff5555";
    }
});

// SUPPORT FORM
const supportForm = document.querySelector("#supportForm");
const supportResult = document.querySelector("#supportResult");

if (supportForm) {
    supportForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.querySelector("#supportName").value.trim();
        const email = document.querySelector("#supportEmail").value.trim();
        const subject = document.querySelector("#supportSubject").value.trim();
        const message = document.querySelector("#supportMessage").value.trim();

        if (!name || !email || !subject || !message) {
            supportResult.textContent = "PLEASE COMPLETE ALL FIELDS.";
            supportResult.style.color = "#ff5555";
            return;
        }

        supportResult.textContent =
            "YOUR MESSAGE IS READY. ONLINE SENDING IS NOT CONFIGURED YET.";

        supportResult.style.color = "#64e6c2";

        supportForm.reset();
    });
}

// RESTART
function restartGame() {
    completedDoors.clear();

    secretDoors.forEach(function(door, index) {
        door.classList.remove("completed");
        door.textContent = "0" + (index + 1);
    });

    answerInput.value = "";
    result.textContent = "";

    document.querySelectorAll(".challenge").forEach(function(challenge) {
        challenge.querySelector(".answer").value = "";
        challenge.querySelector(".result").textContent = "";
    });

    finalAnswer.value = "";
    finalResult.textContent = "";

    showScreen("home");
}

document.querySelector("#restartButton").addEventListener("click", restartGame);
document.querySelector("#endingRestart").addEventListener("click", restartGame);

