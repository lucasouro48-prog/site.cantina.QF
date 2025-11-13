
(function(){
 
  const qs = s => document.querySelector(s);
  const qsa = s => Array.from(document.querySelectorAll(s));

 
  const CART_KEY = 'cantina_cart_v1';

  function loadCart(){
    try{
      return JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    } catch(e){
      return {};
    }
  }
  function saveCart(cart){
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }

  function addItem(item){
    const cart = loadCart();
    if(cart[item.id]){
      cart[item.id].qty += 1;
    } else {
      cart[item.id] = Object.assign({}, item, { qty: 1 });
    }
    saveCart(cart);
    animateAdd();
  }

  function removeItem(id){
    const cart = loadCart();
    delete cart[id];
    saveCart(cart);
    renderCart();
  }

  function changeQty(id, delta){
    const cart = loadCart();
    if(!cart[id]) return;
    cart[id].qty += delta;
    if(cart[id].qty <= 0) delete cart[id];
    saveCart(cart);
    renderCart();
  }

  function getTotal(){
    const cart = loadCart();
    let total = 0;
    Object.values(cart).forEach(i => total += i.price * i.qty);
    return total;
  }

  function updateCartCount(){
    const cart = loadCart();
    const count = Object.values(cart).reduce((s,i)=> s + i.qty, 0);
    
    ['#cart-count','#cart-count-2','#cart-count-3'].forEach(id => {
      const el = document.querySelector(id);
      if(el) el.textContent = count;
    });
  }

  function renderCart(){
    const container = qs('#cart-items');
    const totalEl = qs('#cart-total');
    if(!container || !totalEl) return;
    const cart = loadCart();
    container.innerHTML = '';
    if(Object.keys(cart).length === 0){
      container.innerHTML = '<p>Seu carrinho está vazio.</p>';
      totalEl.textContent = '0.00';
      return;
    }
    Object.values(cart).forEach(i => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <img src="${i.img || 'images/placeholder.jpg'}" alt="${i.name}">
        <div class="meta">
          <div style="font-weight:600">${i.name}</div>
          <div style="color:#666">R$ ${i.price.toFixed(2)} x ${i.qty} = R$ ${(i.price*i.qty).toFixed(2)}</div>
        </div>
        <div>
          <div class="qty-controls">
            <button class="btn small dec" data-id="${i.id}">-</button>
            <span style="padding:0 6px">${i.qty}</span>
            <button class="btn small inc" data-id="${i.id}">+</button>
          </div>
          <div style="margin-top:6px">
            <button class="btn small remove" data-id="${i.id}">Remover</button>
          </div>
        </div>
      `;
      container.appendChild(div);
    });

    totalEl.textContent = getTotal().toFixed(2);

    
    qsa('.inc').forEach(b => b.addEventListener('click', e => changeQty(e.currentTarget.dataset.id, 1)));
    qsa('.dec').forEach(b => b.addEventListener('click', e => changeQty(e.currentTarget.dataset.id, -1)));
    qsa('.remove').forEach(b => b.addEventListener('click', e => removeItem(e.currentTarget.dataset.id)));
  }

  
  function wireAddButtons(){
    qsa('.add-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const name = btn.dataset.name;
        const price = parseFloat(btn.dataset.price || '0');
        
        let img = 'images/placeholder.jpg';
        try{
          const card = btn.closest('.card');
          const imgel = card && card.querySelector('img');
          if(imgel) img = imgel.getAttribute('src');
        }catch(e){}
        addItem({ id, name, price, img });
      });
    });
  }

  
  function setupCartModal(){
    const modal = qs('#cart-modal');
    if(!modal) return;
    const openBtns = qsa('#cart-btn,#cart-btn-2,#cart-btn-3');
    openBtns.forEach(b => b.addEventListener('click', () => {
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden','false');
      renderCart();
    }));
    const close = qs('#close-cart');
    if(close) close.addEventListener('click', () => {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden','true');
    });
    
    const checkout = qs('#checkout-btn');
    if(checkout) checkout.addEventListener('click', () => {
      alert('Simulação: pedido finalizado!\n(Na versão real aqui você integraria pagamento/entrega.)');
      localStorage.removeItem(CART_KEY);
      renderCart();
      updateCartCount();
      modal.classList.add('hidden');
    });
  }

  function animateAdd(){
   
    const btn = document.activeElement;
    if(btn && btn.classList.contains('add-cart')){
      btn.textContent = '✔ Adicionado';
      setTimeout(()=> btn.textContent = 'Adicionar',900);
    }
  }

  // initial
  document.addEventListener('DOMContentLoaded', () => {
    wireAddButtons();
    setupCartModal();
    updateCartCount();
  });

  
})();
