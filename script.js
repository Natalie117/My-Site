    const DB_URL = 'https://awfejddhrsthiwwobdix.supabase.co';
    const DB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3ZmVqZGRocnN0aGl3d29iZGl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwNTQ4MzEsImV4cCI6MjA4MTYzMDgzMX0.M6bwk3qYRg4eOStS-YkjBXSXgPz-nBK9VdIUyD5JEAQ';
    
    const sb = supabase.createClient(DB_URL, DB_KEY);
    let myCart = [];

    const app = {
        
        init: function() {
            this.showPage('home'); 
        },

        updateCartCount: function() {
            const countSpan = document.getElementById('cart-count');
            if(countSpan) countSpan.innerText = myCart.length;
        },

        showPage: async function(page) {
            const container = document.getElementById('app');
            container.innerHTML = '<div style="text-align:center; margin-top:50px; color:#666;">Завантаження...</div>';

            if (page === 'home') {
                const { data: products, error } = await sb.from('products').select('*');
                
                if (error) { container.innerHTML = `<div class="error-msg">Помилка: ${error.message}</div>`; return; }
                if (!products || products.length === 0) { container.innerHTML = `<div class="error-msg">Товарів поки немає.</div>`; return; }

                let html = '<h2>Нова Колекція</h2><div class="grid">';
                
                products.forEach(p => {
                    const imgSrc = p.image_url ? p.image_url : 'https://placehold.co/400?text=No+Photo';
                    const price = p.price ? p.price : 0;
                    
                    html += `
                    <div class="card">
                        <img src="${imgSrc}" alt="${p.name}" onerror="this.src='https://placehold.co/400?text=Image+Error';">
                        <div class="card-body">
                            <h3>${p.name}</h3>
                            <div class="price">${price} грн</div>
                            <button class="action-btn" onclick="app.addToCart('${p.name}', ${price})">Додати в кошик</button>
                        </div>
                    </div>`;
                });
                
                html += '</div>';
                container.innerHTML = html;
            } 
            
            else if (page === 'cart') {
                if (myCart.length === 0) { 
                    container.innerHTML = `
                    <div style="text-align:center; margin-top: 50px;">
                        <h2>Ваш кошик порожній</h2>
                        <p style="color:#666; margin-bottom:20px;">Оберіть щось стильне в каталозі.</p>
                        <button class="action-btn" style="max-width:200px;" onclick="app.showPage('home')">Перейти в каталог</button>
                    </div>`; 
                    return; 
                }

                let html = `<h2>Оформлення замовлення</h2>`;
                let total = 0;
                
                html += `<div style="max-width: 600px; margin: 0 auto;">`;
                
                myCart.forEach((item, index) => {
                    html += `
                    <div class="cart-item">
                        <div class="cart-item-info">
                            <span>${item.name}</span> 
                            <b>${item.price} грн</b>
                        </div>
                        <button class="remove-btn" onclick="app.removeFromCart(${index})" title="Видалити">
                            ✖
                        </button>
                    </div>`;
                    total += item.price;
                });
                
                html += `
                <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee;">
                    <h3 style="text-align:right">Разом: ${total} грн</h3>
                    
                    <div style="background: white; padding: 20px; border-radius: 12px; border: 1px solid #eee; margin-top: 20px;">
                        <h4 style="margin-top:0">Ваші дані</h4>
                        <input id="orderName" placeholder="Ваше Ім'я">
                        <input id="orderPhone" placeholder="Номер телефону">
                        <button class="action-btn" onclick="app.makeOrder(${total})">Підтвердити замовлення</button>
                    </div>
                </div></div>`;
                
                container.innerHTML = html;
            }

            else if (page === 'feedback') {
                container.innerHTML = `
                <div style="max-width: 500px; margin: 0 auto;">
                    <h2>Зв'яжіться з нами</h2>
                    <p style="color:#666; margin-bottom: 20px;">Ми завжди раді допомогти вам з вибором.</p>
                    <div style="background:white; padding:25px; border-radius:12px; border:1px solid #eee;">
                        <input id="fbName" placeholder="Як до вас звертатися?">
                        <textarea id="fbMsg" placeholder="Ваше повідомлення..." rows="5"></textarea>
                        <button class="action-btn" onclick="app.sendFeedback()">Надіслати повідомлення</button>
                    </div>
                </div>`;
            }

            else if (page === 'admin') {
                const pass = prompt("Введіть пароль адміністратора(admin123):");
                if(pass !== 'admin123') { this.showPage('home'); return; }
                
                const { data: orders } = await sb.from('orders').select('*').order('id', { ascending: false });
                
                let html = '<h2>Панель адміністратора</h2>';
                html += '<div style="display:flex; flex-direction:column; gap:15px;">';
                
                (orders || []).forEach(o => { 
                    html += `
                    <div style="background:white; padding:20px; border-radius:12px; border:1px solid #eee; display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <div style="font-weight:bold; font-size:1.1em;">Замовлення #${o.id}</div>
                            <div style="color:#666; font-size:0.9em;">${o.customer_name} (${o.phone})</div>
                        </div>
                        <div style="font-weight:bold; color:var(--primary); font-size:1.2em;">${o.total_price} грн</div>
                    </div>`; 
                });
                
                html += '</div>';
                container.innerHTML = html;
            }
        },

        addToCart: function(name, price) {
            myCart.push({ name, price });
            this.updateCartCount(); 
            alert("Товар додано в кошик!");
        },

        removeFromCart: function(index) {
            if(confirm("Видалити цей товар з кошика?")) {
                myCart.splice(index, 1);
                this.updateCartCount();
                this.showPage('cart'); 
            }
        },

        makeOrder: async function(total) {
            const name = document.getElementById('orderName').value;
            const phone = document.getElementById('orderPhone').value;
            
            if(!name || !phone) { alert("Будь ласка, введіть ім'я та телефон"); return; }

            const { error } = await sb.from('orders').insert([{ customer_name: name, phone: phone, total_price: total, status: 'new' }]);
            if(error) alert("Помилка: " + error.message);
            else {
                alert("Дякуємо! Менеджер зв'яжеться з вами.");
                myCart = []; 
                this.updateCartCount();
                this.showPage('home');
            }
        },

        sendFeedback: async function() {
            const name = document.getElementById('fbName').value;
            const msg = document.getElementById('fbMsg').value;
            await sb.from('feedback').insert([{ name: name, message: msg }]);
            alert("Повідомлення успішно надіслано!");
            this.showPage('home');
        }
    };

    app.init();