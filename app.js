import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB7wPBs11xaQVcuWVSMnoccbmvlMxvfy08",
  authDomain: "expense-tracker-pwa-1cfb4.firebaseapp.com",
  projectId: "expense-tracker-pwa-1cfb4",
  storageBucket: "expense-tracker-pwa-1cfb4.firebasestorage.app",
  messagingSenderId: "139379462697",
  appId: "1:139379462697:web:e6d6065be66f6bcae14238"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

enableIndexedDbPersistence(db).catch((err) => console.log("Offline persistence error:", err.code));

const form = document.getElementById('transaction-form');
const list = document.getElementById('transaction-list');
const balanceEl = document.getElementById('balance');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('type').value;
    const amount = parseFloat(document.getElementById('amount').value);
    
    try {
        await addDoc(collection(db, 'transactions'), {
            type: type,
            amount: type === 'expense' ? -amount : amount,
            category: document.getElementById('category').value,
            description: document.getElementById('description').value,
            date: document.getElementById('date').value,
            timestamp: new Date()
        });
        form.reset();
    } catch (e) {
        console.error("Error adding document: ", e);
    }
});

const q = query(collection(db, 'transactions'), orderBy('timestamp', 'desc'));
onSnapshot(q, (snapshot) => {
    list.innerHTML = '';
    let totalBalance = 0;

    snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = docSnap.id;
        totalBalance += data.amount;

        const li = document.createElement('li');
        li.className = data.type;
        li.innerHTML = `
            <div>
                <strong>${data.category}</strong> <br>
                <small>${data.date} | ${data.description}</small>
            </div>
            <div>
                <span>₱${Math.abs(data.amount).toFixed(2)}</span>
                <button class="delete-btn" data-id="${id}">X</button>
            </div>
        `;
        list.appendChild(li);
    });

    balanceEl.innerText = `₱${totalBalance.toFixed(2)}`;
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const docId = e.target.getAttribute('data-id');
            await deleteDoc(doc(db, 'transactions', docId));
        });
    });
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js')
            .then(reg => console.log('Service Worker Registered!', reg))
            .catch(err => console.error('Service Worker Registration Failed!', err));
    });
}