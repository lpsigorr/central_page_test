# Company Portal Prototype

## 🎯 What This Is

This is a **working prototype** of an internal company portal that demonstrates the concept you want to build for FB Logistics. It shows how to:

- Fetch data from a database/API
- Display it with clean UI/UX
- Search across different data types
- Provide quick actions (view, download, send, etc.)

**Current Status:** Uses DummyJSON API (free public data) as a stand-in for your real company server.

---

## 🚀 How to Run It

### Option 1: Just open in browser
1. Open `index.html` in any web browser
2. The page will load and fetch data from DummyJSON automatically
3. Try searching for: "Emily", "phone", "laptop", etc.

### Option 2: Run with local server (recommended)
```bash
# Navigate to the folder
cd /home/claude/company-portal-prototype

# Start a simple HTTP server
python3 -m http.server 8000

# Open in browser: http://localhost:8000
```

---

## 📊 What You Can Do

### 1. **Search Everything**
- Type in the search bar
- Results update in real-time
- Searches across employees, equipment, posts, tasks

### 2. **Filter by Type**
- Click filter buttons: All / Employees / Equipment / Announcements
- Narrows search to specific data type

### 3. **Quick Access Sections**
- Click any quick link card
- Loads all items from that category
- Shows total count for each section

### 4. **Actions on Results**
- **View Profile/Details** - See full info
- **Send Email** - Contact person
- **Download Info** - Get document
- **Share** - Distribute content

*(These are placeholders - you'll implement real functionality)*

---

## 🔄 How to Adapt This for FB Logistics

### Step 1: Replace the API endpoints

In `script.js`, change this:
```javascript
const API_BASE = 'https://dummyjson.com';
```

To your company server:
```javascript
const API_BASE = 'http://your-company-server.local/api';
// or
const API_BASE = '/api'; // if hosted on same server
```

### Step 2: Update data structure

The current code expects data like:
```javascript
{
  users: [{ firstName, lastName, email, phone, company: { department } }],
  products: [{ title, price, category }],
  // etc.
}
```

You'll need to match your company's data format. For example, if FB Logistics has:
- Drivers
- Vehicles (trucks)
- Shipments
- Documents

Update the fetch calls in `initializePortal()`:
```javascript
const [driversRes, vehiclesRes, shipmentsRes] = await Promise.all([
    fetch(`${API_BASE}/drivers`),
    fetch(`${API_BASE}/vehicles`),
    fetch(`${API_BASE}/shipments`)
]);
```

### Step 3: Customize the quick links

In `index.html`, change the quick links to match FB Logistics needs:

```html
<a href="#" class="quick-link" data-section="drivers">
    <span class="icon">👨‍✈️</span>
    <span class="label">Drivers</span>
    <span class="count" id="driversCount">Loading...</span>
</a>

<a href="#" class="quick-link" data-section="vehicles">
    <span class="icon">🚛</span>
    <span class="label">Fleet Vehicles</span>
    <span class="count" id="vehiclesCount">Loading...</span>
</a>

<a href="#" class="quick-link" data-section="shipments">
    <span class="icon">📦</span>
    <span class="label">Active Shipments</span>
    <span class="count" id="shipmentsCount">Loading...</span>
</a>

<a href="#" class="quick-link" data-section="documents">
    <span class="icon">📄</span>
    <span class="label">Documents</span>
    <span class="count" id="documentsCount">Loading...</span>
</a>
```

### Step 4: Customize result cards

In `script.js`, update `createResultCard()` function to display your data:

```javascript
case 'driver':
    cardHTML = `
        <div class="result-card-header">
            <div>
                <div class="result-card-title">${item.name}</div>
                <div class="result-card-subtitle">License: ${item.licenseNumber}</div>
            </div>
            <div class="result-card-badge">👨‍✈️ Driver</div>
        </div>
        <div class="result-card-content">
            <div class="result-card-info">📞 ${item.phone}</div>
            <div class="result-card-info">🚛 Current Vehicle: ${item.vehicleId || 'None'}</div>
            <div class="result-card-info">📍 Status: ${item.status}</div>
        </div>
        <div class="result-card-actions">
            <button class="action-btn primary" onclick="viewDriver(${item.id})">View Profile</button>
            <button class="action-btn" onclick="assignRoute(${item.id})">Assign Route</button>
        </div>
    `;
    break;
```

### Step 5: Implement real actions

Replace the placeholder functions with real functionality:

```javascript
function viewDriver(id) {
    // Fetch full driver details
    fetch(`${API_BASE}/drivers/${id}`)
        .then(res => res.json())
        .then(driver => {
            // Display in modal or new page
            showDriverModal(driver);
        });
}

function downloadDocument(id) {
    // Trigger actual download
    window.location.href = `${API_BASE}/documents/${id}/download`;
}

function sendEmail(email) {
    // Open email client or internal messaging
    window.location.href = `mailto:${email}`;
    // Or use internal API to send message
}
```

---

## 🎨 Customization Options

### Change Colors
In `styles.css`, update the gradient:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

To FB Logistics brand colors:
```css
background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
```

### Add Company Logo
In `index.html`, replace the emoji with your logo:
```html
<header class="header">
    <div class="header-content">
        <img src="path/to/fb-logistics-logo.png" alt="FB Logistics" style="height: 40px;">
        <h1>FB Logistics Portal</h1>
```

### Add Authentication
Before the portal loads, add login check:
```javascript
// At the top of script.js
async function checkAuth() {
    const token = localStorage.getItem('auth_token');
    if (!token) {
        window.location.href = '/login';
        return false;
    }
    return true;
}

// Then in DOMContentLoaded:
document.addEventListener('DOMContentLoaded', async () => {
    if (await checkAuth()) {
        initializePortal();
        setupEventListeners();
    }
});
```

---

## 📁 File Structure

```
company-portal-prototype/
├── index.html          # Main HTML structure
├── styles.css          # All styling
├── script.js           # All functionality
└── README.md           # This file
```

---

## 🔑 Key Features Demonstrated

✅ **Real-time search** across multiple data types  
✅ **Filter system** to narrow results  
✅ **Quick access** to common sections  
✅ **Clean, modern UI** with smooth animations  
✅ **Responsive design** (works on desktop & mobile)  
✅ **Action buttons** for common tasks  
✅ **Loading states** and error handling  
✅ **Organized result cards** with relevant info  

---

## 🛠️ What to Do Next at FB Logistics

1. **Map your data** - What tables/files exist on the server?
2. **Create API endpoints** - If they don't exist yet (or use direct file access)
3. **Update this prototype** with your data structure
4. **Test with real data** - Start with one section (e.g., just drivers)
5. **Add authentication** - Ensure only authorized staff can access
6. **Deploy internally** - Put it on your company server
7. **Gather feedback** - Let colleagues use it and improve based on their needs

---

## 💡 Tips

- **Start small**: Don't try to build everything at once. Get one section working perfectly.
- **Use real use cases**: Ask your coworkers "what do you search for most?" and prioritize that.
- **Keep it fast**: The portal should load quickly and respond instantly to searches.
- **Make it obvious**: If people need training to use it, the UI isn't clear enough.
- **Iterate based on usage**: Track what people search for most and optimize those paths.

---

## 🤔 Questions You Should Answer

Before deploying at FB Logistics:

1. **Where is the data stored?** (SQL database, file shares, both?)
2. **How do people access it now?** (Windows Explorer, specific apps, manual asking?)
3. **What permissions exist?** (Can everyone see everything?)
4. **What's the most common search?** (Driver info, vehicle status, shipment tracking?)
5. **What actions are most needed?** (Download docs, check status, send message?)

Answer these, and you'll know exactly how to customize this prototype for your company.

---

## 📞 Need Help?

If you get stuck adapting this for FB Logistics, come back with:
- Your data structure (what fields exist in your database/files)
- Your server setup (how you access the data)
- What you're trying to add (specific feature)

And I'll help you modify the code!