// Time conversion to minutes
function getMinutes(days, hours, minutes) {
  return (parseInt(days || 0, 10) * 1440) + 
         (parseInt(hours || 0, 10) * 60) + 
         parseInt(minutes || 0, 10);
}

// Reset form
function rst() {
  const form = document.getElementById("rst");
  if (form) form.reset();
}

// Pad numbers with leading zeros (e.g. 5 -> "05")
function pad(val) {
  return String(val).padStart(2, '0');
}

// Convert minutes to RouterOS limit-uptime string (HH:MM:00)
function formatToRouterOSTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${pad(hours)}:${pad(minutes)}:00`;
}

// Generate random voucher string based on charset option
function generateRandom(charsetOption, length) {
  const charsets = {
    1: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
    2: "abcdefghijklmnopqrstuvwxyz",
    3: "0123456789",
    4: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    5: "aBcDeFgHiJkLmNoPqRsTuVwXyZ",
    6: "aBc123456789"
  };

  const pool = charsets[charsetOption] || charsets[1];
  let result = "";
  for (let i = 0; i < length; i++) {
    result += pool.charAt(Math.floor(Math.random() * pool.length));
  }
  return result;
}

// Main generation function: constructs MikroTik script and voucher payload
function generateMikrotikScript() {
  const vendo = document.getElementById("Vendo").value.trim();
  const prefix = document.getElementById("Prefix").value.toUpperCase().substring(0, 3);
  const length = parseInt(document.getElementById("Length").value, 10);
  const charType = parseInt(document.getElementById("char").value, 10);
  const price = document.getElementById("Price").value.trim();
  const quantity = parseInt(document.getElementById("Quantity").value, 10);
  const dataPkg = document.getElementById("Data").value.trim() || '0';

  const lDays = document.getElementById("LDays").value;
  const lHours = document.getElementById("LHours").value;
  const lMins = document.getElementById("LMinutes").value;

  const vDays = document.getElementById("VDays").value;
  const vHours = document.getElementById("VHours").value;
  const vMins = document.getElementById("VMinutes").value;

  const profile = document.getElementById("Profile").value || "default";
  const server = document.getElementById("Server").value || "all";
  const type = document.getElementById("userpass").checked ? "userpass" : "useronly";

  const uptimeMins = getMinutes(lDays, lHours, lMins);
  const validityMins = getMinutes(vDays, vHours, vMins);
  const uptimeFormatted = formatToRouterOSTime(uptimeMins);
  const comment = `${validityMins}m,${price},${dataPkg},${vendo}`;

  let outputHTML = "";
  let plainText = "/ip hotspot user\n";
  let voucherData = [];

  for (let i = 0; i < quantity; i++) {
    const randomSuffix = generateRandom(charType, length - prefix.length);
    const username = prefix + randomSuffix;
    const passwordPart = (type === "userpass") ? ` password="${username}"` : '';
    const dataLimit = (dataPkg !== '0') ? ` limit-bytes-total="${dataPkg}"` : '';

    const line = `add name="${username}"${passwordPart} server="${server}" profile="${profile}" comment="${comment}" limit-uptime="${uptimeFormatted}"${dataLimit}`;
    outputHTML += `<span>${line}</span><br>`;
    plainText += line + "\n";

    voucherData.push({
      vendorName: vendo,
      amount: price,
      durationInSeconds: validityMins * 60,
      codes: [username]
    });
  }

  // Render script output
  const outputEl = document.getElementById("Output");
  if (outputEl) outputEl.innerHTML = outputHTML;

  // Persist script to localStorage
  localStorage.setItem("voucherScript", plainText.trim());

  // Format voucher data for template.html (vendor|price|duration|code1#code2~...)
  let dataString = "";
  voucherData.forEach(item => {
    dataString += `${item.vendorName}|${item.amount}|${item.durationInSeconds}|${item.codes.join('#')}~`;
  });
  localStorage.setItem("voucherData", dataString);

  // Enable the "Send to Mikrotik" button
  const genBtn = document.getElementById("generateButton");
  if (genBtn) genBtn.disabled = false;
}

// Print vouchers via popup window
function printvoucher() {
  const today = new Date().toISOString().split('T')[0];
  const vendo = $("#Vendo").val() || "JuanFi";
  const price = $("#Price").val() || "0";
  const qty = $("#Quantity").val() || "0";
  const title = `${vendo}_${price}_${qty}pcs_${today}`;

  const printBody = document.getElementById("PrintBody");
  if (!printBody || printBody.innerHTML.trim() === '') {
    // If no PrintBody exists on page, redirect to template view
    window.location.href = 'template.html';
    return;
  }

  const content = printBody.innerHTML;
  const printWindow = window.open('', '', "height=800, width=800");
  printWindow.document.write("<html><head>");
  printWindow.document.write("<link href='css/voucher.css' rel='stylesheet'>");
  printWindow.document.write(`<title>${title}</title>`);
  printWindow.document.write("</head><body>");
  printWindow.document.write(content);
  printWindow.document.write("</body></html>");

  setTimeout(() => {
    printWindow.document.close();
    printWindow.print();
    printWindow.close();
  }, 500);
}