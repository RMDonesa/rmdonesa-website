<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

$dataFile = 'router_data.json';
$data = ['router1' => 'No data', 'router2' => 'No data', 'router3' => 'No data'];

// Check if the file exists and read existing data
if (file_exists($dataFile)) {
    $data = json_decode(file_get_contents($dataFile), true);
}

// Get the router and data from the URL (GET parameters)
$router = isset($_GET['router']) ? $_GET['router'] : null;
$code = isset($_GET['code']) ? $_GET['code'] : null;

// If valid data, update the corresponding router's data
if ($router && $code && array_key_exists($router, $data)) {
    $data[$router] = htmlspecialchars($code); // Sanitize input to prevent XSS
    file_put_contents($dataFile, json_encode($data)); // Save updated data
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    
    <title>RM Remote</title>
    <style>
            body {
            background-color: #121212;
            color: #e0e0e0;
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            min-height: 100vh;
        }

        .title {
            font-size: 3rem;
            color: #bb86fc;
            text-align: center;
            margin-top: 1rem;
            text-shadow: 0 0 10px #bb86fc, 0 0 20px #bb86fc, 0 0 30px #ff00ff, 0 0 40px #ff00ff;
            animation: flicker 1.5s infinite;
        }

        @keyframes flicker {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
        }

        h1 {
            text-align: center;
            font-size: 1.5rem;
            color: #bb86fc;
            margin: 1.5rem 0;
        }

        code {
            display: block;
            background-color: #2e2e2e;
            color: #f5f5f5;
            padding: 1.5rem;
            border-radius: 8px;
            font-size: 1.5rem;
            
            margin: 1rem auto;
            width: 90%;
            max-width: 700px;
             text-align: center; /* Centers text inside the code block */
            word-wrap: break-word;
            cursor: pointer;
            box-shadow: 0 0 10px rgba(255, 255, 255, 0.4);
        }

        code:hover {
            text-shadow: 0 0 10px rgba(255, 255, 255, 0.8), 0 0 20px rgba(255, 255, 255, 0.6), 0 0 30px rgba(255, 255, 255, 0.4);
        }

        .copy-message {
            display: none;
            color: #bb86fc;
            font-size: 1rem;
            margin-top: 0.5rem;
            text-align: center;
        }

        footer {
    position: fixed;
    bottom: 0;
    right:0;
    width: 100%;
    background-color: #1f1f1f;
    color: #bb86fc;
    font-size: 1rem;
    text-align: center;
    padding: 1rem 0;
    z-index: 1000; /* Ensures it's on top */
}

.scrolling-text {
    display: inline-block;
    white-space: nowrap;
    padding-right: 100%; /* Adds space after the text */
    animation: scroll-left 10s linear infinite; /* Makes the text scroll */
}

@keyframes scroll-left {
    0% {
        transform: translateX(100%);
    }
    100% {
        transform: translateX(-100%);
    }
}


        @media (max-width: 768px) {
            .title { font-size: 2.5rem; }
            h1 { font-size: 1.25rem; }
            code { font-size: 1.5rem; padding: 1rem; }
            .copy-message, footer marquee { font-size: 1.5rem; }
        }
        body {
            font-family: Arial, sans-serif;
            background-color: #181818;
            color: #ccc;
            padding: 20px;
        }

        h2 { text-align: center; }

        .device-container {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 20px;
            margin-top: 20px;
            padding: 0 20px;
        }

        .device-card {
            background-color: #2d2d2d;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            cursor: pointer;
            transition: transform 0.3s ease-in-out;
        }

        .device-card:hover { transform: translateY(-5px); }

        .button-group { display: flex; justify-content: center; gap: 10px; margin-top: 10px; }

        .btn {
            padding: 10px 15px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
        }
        .btn-on { background-color: #28a745; color: white; }
        .btn-off { background-color: #dc3545; color: white; }
        .btn-script { background-color: #007bff; color: white; /*width: 100%;*/ margin-top: 10px; }

        .status {
            font-weight: bold;
            margin-top: 10px;
        }

        /* ✅ MODAL STYLING */
        .modal {
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.7);
            justify-content: center;
            align-items: center;
        }

        .modal-content {
            background-color: #2d2d2d;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
          /*  width: 400px;*/
        }

        .btn-close { background-color: #dc3545; color: white; width: 100%; margin-top: 10px; }

        /* ✅ Notification for "Script Copied" */
        #copyNotification {
            display: none;
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #28a745;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            box-shadow: 0px 0px 10px rgba(0,0,0,0.3);
            font-weight: bold;
            z-index: 1000;
        }
.device-card.offline {
    opacity: 0.5;
    pointer-events: none;
    filter: grayscale(100%);
}
.btn-greyed-out {
    background-color: #ccc;
    cursor: not-allowed;
}
/* Notification styles */
.status-notification {
    display: none;
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #28a745;
    color: white;
    padding: 10px 20px;
    border-radius: 5px;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
    font-weight: bold;
    z-index: 1000;
    transition: opacity 0.5s ease-in-out;
    text-align: center; /* Ensures text is centered */
    white-space: nowrap; /* Prevents text wrapping if needed */
}


.status-notification.error {
    background: #dc3545; /* Red for errors */
}

.status-notification.success {
    background: #28a745; /* Green for success */
}
 .tab-button {
      padding: 10px 20px;
      margin: 0 5px;
      background-color: #1f1f1f;
      border: none;
      border-radius: 4px;
      color: #e0e0e0;
      cursor: pointer;
      transition: background-color 0.2s, color 0.2s;
    }

    .tab-button:hover {
      background-color: #2a2a2a;
    }

    /* Active tab */
    .tab-button.active {
      background-color: #bb86fc;
      color: #121212;
    }

    </style>

    <script>
        let devices = [];
        let isAdmin = false;
        let currentDeviceIndex = null;

        function checkAdmin() {
            const urlParams = new URLSearchParams(window.location.search);
            isAdmin = urlParams.get("user") === "admin";
        }

        async function loadDevices() {
            try {
                checkAdmin();
                const response = await fetch('/api/devices.json?v=' + Date.now());
                if (!response.ok) throw new Error('Failed to load JSON');

                devices = await response.json();
                renderDevices();
            } catch (error) {
                console.error("Error loading devices.json:", error);
            }
        }

        function renderDevices() {
    const deviceContainer = document.getElementById("deviceContainer");
    deviceContainer.innerHTML = '';

    devices.forEach((device, index) => {
        if (!isAdmin && !device.enabled) {
            return;
        }

        let buttonsHTML = generateButtonsHTML(device, index);
        let scriptButton = isAdmin ? `<button class="btn btn-script" onclick="openScriptModal(${index})">Generate Scripts</button>` : "";

        // Set the offline class based on the device's initial online status
        let offlineClass = device.online === false ? 'offline' : '';

        deviceContainer.innerHTML += `
            <div class="device-card ${offlineClass}" id="device-${device.device_id}">
                <h3>${device.name}</h3>
                <p>${getDeviceTypeText(device.type)}</p>
                <div class="status" id="status-${device.device_id}">Loading...</div>
                <div>${buttonsHTML}</div>
                ${scriptButton}
            </div>
        `;

        getDeviceStatus(device.device_id);
    });
}



        function getDeviceTypeText(type) {
            return type === 1 ? "Plug" : type === 2 ? "Multi-Socket" : "Light";
        }

        function generateButtonsHTML(device, index) {
    let buttons = "";

    // Check if the device is offline
    let isOffline = !device.online;
    let deviceClass = isOffline ? 'device-greyed-out' : ''; // Apply greyed-out class to the device if offline

    if (device.type === 2) {  // Multi-socket devices
    for (let i = 1; i <= device.outlets; i++) {
        // Get the outlet name from outlet_names or fallback to "Outlet i"
        let outletName = device.outlet_names ? device.outlet_names[i - 1] : `Outlet ${i}`;
        let statusSymbol = "--"; // Default unknown state
        let outletKey = `switch_${i}`;
        let outletStatus = device.status ? device.status[outletKey] : null;
        
        let isEnabled = (device.button_enabled && device.button_enabled[i - 1] !== undefined) 
                ? device.button_enabled[i - 1] 
                : true; // Default to true if missing

        let shouldDisable = !isAdmin && !isEnabled; // Disable only if NOT admin and button is disabled in JSON

        // Correctly handle the outlet status
        if (outletStatus === true) {
            statusSymbol = "✅"; // On
        } else if (outletStatus === false) {
            statusSymbol = "❌"; // Off
        }

       buttons += `
    <div class="outlet-container ${deviceClass}">
        <div style="${shouldDisable ? 'display: none;' : ''}">
    ${outletName}: <span id="outlet-status-${device.device_id}-${i}">${statusSymbol}</span>
</div>

        ${shouldDisable ? '' : `
        <div class="button-group">
            <button class="btn btn-on" onclick="controlDevice('${device.device_id}', 'on', ${i})">ON</button>
            <button class="btn btn-off" onclick="controlDevice('${device.device_id}', 'off', ${i})">OFF</button>
        </div>`}
    </div>`;

    }
}
 else if (device.type === 1) {  // Single-plug devices
        let statusSymbol = "--"; // Default unknown state
        let outletStatus = device.status ? device.status.switch_1 : null;

        // Log the specific outlet status for debugging
        console.log(`Device ${device.device_id} - Outlet 1 Status:`, outletStatus);

        // Handle single-plug status
        if (outletStatus === true) {
            statusSymbol = "✅"; // ON
        } else if (outletStatus === false || outletStatus === null) {
            statusSymbol = "❌"; // OFF or null means it's off
        } else {
            statusSymbol = "--"; // Unknown
        }

        buttons = `
            <div class="outlet-container ${deviceClass}">
                <div>Outlet 1: <span id="outlet-status-${device.device_id}-1">${statusSymbol}</span></div>
                <div class="button-group">
                    <button class="btn btn-on" onclick="controlDevice('${device.device_id}', 'on')">ON</button>
                    <button class="btn btn-off" onclick="controlDevice('${device.device_id}', 'off')">OFF</button>
                </div>
            </div>`;
    } else if (device.type === 3 || device.type === 4) {  // Lights (type 3) or Remote Devices (type 4)
        let statusSymbol = "--"; // Default unknown state
        let outletStatus = device.status ? device.status.switch_1 : null; // Assuming light/remote device has only one switch

        // Log the outlet status for debugging
        console.log(`Device ${device.device_id} - Light/Remote Status:`, outletStatus);

        // Handle Light or Remote Device status
        if (outletStatus === true) {
            statusSymbol = "✅"; // On
        } else if (outletStatus === false) {
            statusSymbol = "❌"; // Off
        } else {
            statusSymbol = "--"; // Unknown
        }

        buttons = `
            <div class="outlet-container ${deviceClass}">
                <div>Light/Remote: <span id="outlet-status-${device.device_id}-1">${statusSymbol}</span></div>
                <div class="button-group">
                    <button class="btn btn-on" onclick="controlDevice('${device.device_id}', 'on')">ON</button>
                    <button class="btn btn-off" onclick="controlDevice('${device.device_id}', 'off')">OFF</button>
                </div>
            </div>`;
    }

    return buttons;
}











        async function getDeviceStatus(device_id) {
    try {
        const response = await fetch('/device_cache.json?v=' + Date.now());
        const data = await response.json();

        if (!data[device_id]) {
            console.warn(`⚠ Device ${device_id} not found in cache!`);
            document.getElementById(`status-${device_id}`).innerHTML = "⚠ Not cached";
            return; // Prevent further errors
        }

        let deviceInfo = data[device_id];
        let isOnline = deviceInfo.online !== undefined ? deviceInfo.online : true;

        devices.forEach(device => {
            if (device.device_id === device_id) {
                device.status = deviceInfo.status || {}; // Ensure status is not undefined

                if (device.type === 2) {  // Multi-outlet device
                    for (let i = 1; i <= device.outlets; i++) {
                        let outletKey = `switch_${i}`;
                        let outletStatus = deviceInfo.status[outletKey] || false;
                        let statusSymbol = outletStatus ? "✅" : "❌";
                        document.getElementById(`outlet-status-${device.device_id}-${i}`).innerText = statusSymbol;
                    }
                } else {  // Single-plug or other device types
                    let outletStatus = deviceInfo.status?.switch_1 || false;
                    let statusSymbol = outletStatus ? "✅" : "❌";
                    document.getElementById(`outlet-status-${device.device_id}-1`).innerText = statusSymbol;
                }
            }
        });

        let deviceCard = document.getElementById(`device-${device_id}`);
        let statusElement = document.getElementById(`status-${device_id}`);

        if (isOnline) {
    deviceCard.classList.remove("offline");
    statusElement.innerHTML = "💪 Device Online";
    console.log(`✅ Device ${device_id} is ONLINE`);
} else {
    deviceCard.classList.add("offline");
    statusElement.innerHTML = "😴 Device Offline";
    console.log(`❌ Device ${device_id} is OFFLINE`);
}

    } catch (error) {
        console.error("❌ Error fetching cached device status:", error);
        document.getElementById(`status-${device_id}`).innerHTML = "Error fetching status!";
        document.getElementById(`device-${device_id}`).classList.add("offline");
    }
}

















async function controlDevice(device_id, command, outlet = null) {
    let url = `https://rmdon.site/devicecontrol.php?device_id=${device_id}&command=${command}`;

    if (outlet) url += `&type=2&outlet=${outlet}`;

    try {
        await fetch(url);

        // Show notification
        showNotification("Command sent successfully!", "success");

        // Update UI immediately for better user feedback
        let statusSymbol = command === "on" ? "✅" : "❌";
        if (outlet) {
            document.getElementById(`outlet-status-${device_id}-${outlet}`).innerText = statusSymbol;
        } else {
            document.getElementById(`outlet-status-${device_id}-1`).innerText = statusSymbol;
        }

        // Remove forced status refresh (since webhook will update JSON)
    } catch (error) {
        console.error("❌ Error sending command:", error);
        showNotification("Failed to send the command.", "error");
    }
}




function showNotification(message, type) {
    const notification = document.getElementById("statusNotification");
    notification.innerHTML = message;
    
    // Clear any previous types
    notification.classList.remove("success", "error");
    
    // Add the correct type class (success or error)
    notification.classList.add(type);

    // Display the notification
    notification.style.display = "block";
    notification.style.opacity = 1;

    // Hide the notification after 3 seconds
    setTimeout(() => {
        notification.style.opacity = 0;
        setTimeout(() => {
            notification.style.display = "none";
        }, 500);  // Wait for opacity transition to finish
    }, 3000);
}



        function openScriptModal(index) {
            currentDeviceIndex = index;
            let device = devices[index];
            let scriptContent = "";

            if (device.type === 2) {
                for (let i = 1; i <= device.outlets; i++) {
                    scriptContent += `
                        <button class="btn btn-on" onclick="copyScript('${device.device_id}', 'on', ${i})">Outlet ${i} ON</button>
                        <button class="btn btn-off" onclick="copyScript('${device.device_id}', 'off', ${i})">Outlet ${i} OFF</button><br>`;
                }
            } else {
                scriptContent += `
                    <button class="btn btn-on" onclick="copyScript('${device.device_id}', 'on')">Turn ON</button>
                    <button class="btn btn-off" onclick="copyScript('${device.device_id}', 'off')">Turn OFF</button>`;
            }

            document.getElementById("scriptModal").innerHTML = `
    <div class="modal-content">
        <h3>Generate Script</h3>
        <label>
            <input type="checkbox" id="mikrotikCheckbox"> For Mikrotik
        </label>
        <br><br>
        ${scriptContent}
        <button class="btn btn-close" onclick="closeModal()">Close</button>
    </div>`;

            document.getElementById("scriptModal").style.display = "flex";
        }

        function copyScript(device_id, command, outlet = null) {
    let isMikrotik = document.getElementById("mikrotikCheckbox")?.checked;
    let script;

    if (isMikrotik) {
        let url = `https://rmdon.site/devicecontrol.php?device_id=${device_id}&command=${command}`;
        if (outlet) url += `&type=2&outlet=${outlet}`;
        script = `/tool fetch url="${url}" mode=https keep-result=no`;
    } else {
        script = `https://rmdon.site/devicecontrol.php?device_id=${device_id}&command=${command}`;
        if (outlet) script += `&type=2&outlet=${outlet}`;
    }

    navigator.clipboard.writeText(script).then(() => {
        document.getElementById("copyNotification").style.display = "block";
        setTimeout(() => {
            document.getElementById("copyNotification").style.display = "none";
        }, 2000);
    });
}


        function closeModal() {
            document.getElementById("scriptModal").style.display = "none";
        }

        setInterval(() => {
    fetch('/device_cache.json?v=' + Date.now())  // Check for new updates every 30 seconds
        .then(response => response.json())
        .then(updatedCache => {
            devices.forEach(device => {
                if (updatedCache[device.device_id]) {
                    getDeviceStatus(device.device_id);
                }
            });
        })
        .catch(error => console.error("❌ Error checking for updates:", error));
}, 60000); // Refresh every 30 seconds (or even longer)


        window.onload = loadDevices;

 
        
    </script>
</head>
<body>

<!-- ✅ Tabs Header -->
<div style="text-align:center; margin-bottom:20px;">
    <button
      onclick="showTab('remoteTab')"
      id="remoteTabBtn"
      class="tab-button active"
    >
      Remote
    </button>
    <button
      onclick="showTab('otherTab')"
      id="otherTabBtn"
      class="tab-button"
    >
      Wifi Codes
    </button>
  </div>

<!-- ✅ Tab: Remote -->
<div id="remoteTab" class="tab-content" style="display: block;">
    <div class="device-container" id="deviceContainer"></div>
    <div class="modal" id="scriptModal"></div>
    <div id="copyNotification">✅ Script Copied to Clipboard!</div>
    <div id="statusNotification" class="status-notification"></div>
</div>

<!-- ✅ Tab: Other (Put your new HTML/PHP content here) -->
<div id="otherTab" class="tab-content" style="display: none;">
    <div id="otherContent">
    <div class="container">
        <h1>Voucher Code for Redtop Guest</h1>
        <code id="code1" onclick="copyCode('code1')"><?= $data['router1'] ?></code>

        <h1>Voucher Code for Home Guest</h1>
        <code id="code2" onclick="copyCode('code2')"><?= $data['router2'] ?></code>

        <div id="copyMessage" class="copy-message">Code copied to clipboard!</div>

        <h1>Voucher Code for Home Helper</h1>
        <code id="code3" onclick="copyCode('code3')"><?= $data['router3'] ?></code>

        <div id="copyMessage2" class="copy-message">Code copied to clipboard!</div>
    </div>

    <footer>
    <div class="scrolling-text">
        Click the code above to copy it. Use these voucher codes to connect to RM Wifi!
    </div>
</footer>

    
    </div>
</div>
<script>
   function showTab(tabId) {
    // IDs of your tab content divs and buttons
    const tabs    = ['remoteTab', 'otherTab'];
    const buttons = ['remoteTabBtn', 'otherTabBtn'];

    // Loop over tabs: show the one matching `tabId`, hide the rest
    tabs.forEach(id => {
      document.getElementById(id).style.display =
        (id === tabId ? 'block' : 'none');
    });

    // Loop over buttons: add .active to the one matching, remove from others
    buttons.forEach(btnId => {
      const isActive = (btnId === tabId + 'Btn');
      document.getElementById(btnId).classList.toggle('active', isActive);
    });
  }
    function copyCode(codeId) {
            var code = document.getElementById(codeId);
            var textArea = document.createElement('textarea');
            textArea.value = code.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);

            var message = document.getElementById('copyMessage');
            if (codeId === 'code3') {
                message = document.getElementById('copyMessage2');
            }

            message.style.display = 'block';
            setTimeout(function () {
                message.style.display = 'none';
            }, 2000);
        }
         window.addEventListener('DOMContentLoaded', () => {
    showTab('remoteTab');
  });
</script>
</body>
</html>
