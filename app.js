let customers = JSON.parse(localStorage.getItem("customers")) || [];

// Save to LocalStorage
function saveData() {
  localStorage.setItem("customers", JSON.stringify(customers));
  renderCustomers();
  loadCustomerDropdown();
}

// Add Customer
function addCustomer() {
  const name = document.getElementById("custName").value;
  const phone = document.getElementById("custPhone").value;

  if (!name || !phone) return alert("Enter details!");

  customers.push({ name, phone, entries: [], total: 0, paid: 0 });
  saveData();

  document.getElementById("custName").value = "";
  document.getElementById("custPhone").value = "";
}

// Add Entry
function addEntry() {
  const custIndex = document.getElementById("entryCustomer").value;
  const liters = parseFloat(document.getElementById("liters").value);
  const time = document.getElementById("time").value;
  const paid = parseFloat(document.getElementById("paid").value) || 0;

  if (custIndex === "" || isNaN(liters)) return alert("Enter details!");

  let cust = customers[custIndex];
  let cost = liters * 40;
  let today = new Date().toLocaleDateString(); 

  cust.entries.push({ date: today, liters, time, cost, paid });
  cust.total += cost;
  cust.paid += paid;

  saveData();

  document.getElementById("liters").value = "";
  document.getElementById("paid").value = "";
}

// Render Customers
function renderCustomers() {
  const records = document.getElementById("records");
  records.innerHTML = "";
  customers.forEach((c, i) => {
    let balance = c.total - c.paid;
    let entryList = c.entries.map(e => 
      `<li>${e.date} - ${e.time} - ${e.liters}L - ₹${e.cost} (Paid: ₹${e.paid})</li>`
    ).join("");

    let div = document.createElement("div");
    div.className = "customer-card";
    div.innerHTML = `
      <h3>${c.name} (${c.phone})</h3>
      <p>Total Milk: ${c.entries.reduce((sum, e) => sum + e.liters, 0)} L</p>
      <p>Total Amount: ₹${c.total}</p>
      <p>Paid: ₹${c.paid}</p>
      <p><b>Balance: ₹${balance}</b></p>

      <details>
        <summary>📅 Daily Entries</summary>
        <ul>${entryList}</ul>
      </details>

      <button onclick="sendWhatsApp(${i})">Send Bill (WhatsApp)</button>
    `;
    records.appendChild(div);
  });

  // Overall Summary
  if (customers.length > 0) {
    let totalLiters = 0, totalAmount = 0, totalPaid = 0;
    customers.forEach(c => {
      totalLiters += c.entries.reduce((sum, e) => sum + e.liters, 0);
      totalAmount += c.total;
      totalPaid += c.paid;
    });
    let totalBalance = totalAmount - totalPaid;

    let summaryDiv = document.createElement("div");
    summaryDiv.className = "customer-card";
    summaryDiv.innerHTML = `
      <h2>📊 Business Summary</h2>
      <p>Total Milk Sold: ${totalLiters} L</p>
      <p>Total Amount: ₹${totalAmount}</p>
      <p>Total Paid: ₹${totalPaid}</p>
      <p><b>Total Balance: ₹${totalBalance}</b></p>
    `;
    records.appendChild(summaryDiv);
  }
}

// Load Customers in Dropdown
function loadCustomerDropdown() {
  const select = document.getElementById("entryCustomer");
  select.innerHTML = '<option value="">Select Customer</option>';
  customers.forEach((c, i) => {
    let opt = document.createElement("option");
    opt.value = i;
    opt.textContent = c.name;
    select.appendChild(opt);
  });
}

// Send WhatsApp Message
function sendWhatsApp(i) {
  let c = customers[i];
  let balance = c.total - c.paid;
  let msg = `Hello ${c.name},%0ATotal Milk: ${c.entries.reduce((sum, e) => sum + e.liters, 0)}L%0ATotal Amount: ₹${c.total}%0APaid: ₹${c.paid}%0ABalance: ₹${balance}`;
  window.open(`https://wa.me/91${c.phone}?text=${msg}`, "_blank");
}

// Filter by Date
function filterByDate() {
  const selectedDate = document.getElementById("filterDate").value;
  if (!selectedDate) return alert("Select a date!");

  const records = document.getElementById("records");
  records.innerHTML = "";

  customers.forEach((c, i) => {
    let filteredEntries = c.entries.filter(e => {
      let entryDate = new Date(e.date).toISOString().split("T")[0];
      return entryDate === selectedDate;
    });

    if (filteredEntries.length > 0) {
      let totalLiters = filteredEntries.reduce((sum, e) => sum + e.liters, 0);
      let totalCost = filteredEntries.reduce((sum, e) => sum + e.cost, 0);
      let totalPaid = filteredEntries.reduce((sum, e) => sum + e.paid, 0);
      let balance = totalCost - totalPaid;

      let entryList = filteredEntries.map(e => 
        `<li>${e.date} - ${e.time} - ${e.liters}L - ₹${e.cost} (Paid: ₹${e.paid})</li>`
      ).join("");

      let div = document.createElement("div");
      div.className = "customer-card";
      div.innerHTML = `
        <h3>${c.name} (${c.phone})</h3>
        <p>Total Milk: ${totalLiters} L</p>
        <p>Total Amount: ₹${totalCost}</p>
        <p>Paid: ₹${totalPaid}</p>
        <p><b>Balance: ₹${balance}</b></p>

        <details>
          <summary>📅 Daily Entries</summary>
          <ul>${entryList}</ul>
        </details>

        <button onclick="sendWhatsApp(${i})">Send Bill (WhatsApp)</button>
      `;
      records.appendChild(div);
    }
  });
}

renderCustomers();
loadCustomerDropdown();
