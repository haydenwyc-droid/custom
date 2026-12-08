
const $ = id => document.getElementById(id);

const crosshair = $("crosshair");

function updateCrosshair() {
    const size = $("size").value;
    const thickness = $("thickness").value;
    const gap = $("gap").value;
    const opacity = $("opacity").value;
    const dotSize = $("dotSize").value;
    const circleSize = $("circleSize").value;

    const style = crosshair.style;

    style.setProperty("--size", size + "px");
    style.setProperty("--thickness", thickness + "px");
    style.setProperty("--gap", gap + "px");
    style.setProperty("--dot-size", dotSize + "px");
    style.setProperty("--circle-size", circleSize + "px");

    style.setProperty("--x", $("offsetX").value + "px");
    style.setProperty("--y", $("offsetY").value + "px");

    style.setProperty("--colour", $("color").value);

    style.setProperty(
        "--outline",
        $("outline").checked
        ? "0 0 0 1px " + $("outlineColor").value
        : "none"
    );

    style.opacity = opacity / 100;

    ["size", "thickness", "gap", "opacity",
     "dotSize", "circleSize", "offsetX", "offsetY"]
    .forEach(id => {
        $(id + "Val").textContent = $(id).value;
    });

    ["top", "bottom", "left", "right"].forEach(id => {
        crosshair.querySelector("." + id).style.display =
            $(id).checked ? "block" : "none";
    });

    crosshair.querySelector(".dot").style.display =
        $("dotOn").checked ? "block" : "none";

    crosshair.querySelector(".circle").style.display =
        $("circleOn").checked ? "block" : "none";
}

// Update whenever a setting changes
document.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", updateCrosshair);
});

// Reset position
$("reset").onclick = () => {
    $("offsetX").value = 0;
    $("offsetY").value = 0;
    updateCrosshair();
};

// Save presets
function getPresets() {
    return JSON.parse(
        localStorage.getItem("crosshairPresets") || "{}"
    );
}

function refreshPresets() {
    const presets = getPresets();
    const select = $("preset");

    select.innerHTML = '<option value="">Choose preset...</option>';

    Object.keys(presets).forEach(name => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
    });
}

$("save").onclick = () => {
    const name = prompt("Name your crosshair:");

    if (!name || !name.trim()) return;

    const settings = {};

    document.querySelectorAll("input").forEach(input => {
        if (input.type === "checkbox") {
            settings[input.id] = input.checked;
        } else {
            settings[input.id] = input.value;
        }
    });

    const presets = getPresets();
    presets[name.trim()] = settings;

    localStorage.setItem(
        "crosshairPresets",
        JSON.stringify(presets)
    );

    refreshPresets();
    $("preset").value = name.trim();
};

// Load preset
$("load").onclick = () => {
    const name = $("preset").value;

    if (!name) {
        alert("Choose a preset first!");
        return;
    }

    const settings = getPresets()[name];

    Object.entries(settings).forEach(([id, value]) => {
        const input = $(id);

        if (!input) return;

        if (input.type === "checkbox") {
            input.checked = value;
        } else {
            input.value = value;
        }
    });

    updateCrosshair();
};

// Full-page preview
$("fullscreen").onclick = () => {
    document.body.classList.toggle("full");

    $("fullscreen").textContent =
        document.body.classList.contains("full")
        ? "EXIT PREVIEW (ESC)"
        : "ENABLE FULL-PAGE PREVIEW";
};

// Escape key exits preview
document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        document.body.classList.contains("full")
    ) {
        $("fullscreen").click();
    }
});

// Start app
refreshPresets();
updateCrosshair();
