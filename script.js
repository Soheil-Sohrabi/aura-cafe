document.addEventListener('DOMContentLoaded', () => {
    AOS.init({
        duration: 1200,
        once: false,
        offset: 100,         
        anchorPlacement: 'top-bottom' 
    });

    // 1. Data Store
    const products = [
        { id: 1, name: "Midnight Velvet", price: 14.00, img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400", desc: "Charcoal Ristretto" },
        { id: 2, name: "Nitro Cold Brew", price: 9.50, img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400", desc: "Nitrogen Infused" },
        { id: 3, name: "Amber Pour", price: 12.00, img: "https://georgiadiscanteen.com/wp-content/uploads/2024/05/Amber-%CE%B1%CF%81%CF%87%CE%B9%CE%BA%CE%AE.jpg", desc: "Floral Ethiopian" },
        { id: 4, name: "Void Espresso", price: 5.00, img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=400", desc: "Volcanic Dark" },
        { id: 5, name: "Lunar Latte", price: 11.00, img: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=400", desc: "Lavender Honey" },
        { id: 6, name: "Crystal Cortado", price: 7.50, img: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400", desc: "1:1 Balance" },
        { id: 7, name: "Oat Silk", price: 13.00, img: "https://images.unsplash.com/photo-1536935338788-846bb9981813?w=400", desc: "Vegan Smooth" },
        { id: 8, name: "Gold Micro-Lot", price: 45.00, img: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400", desc: "250g Bean Bag" },
        { id: 9, name: "Gaia Cold Press", price: 10.00, img: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400", desc: "Botanical Yield" },
        { id: 10, name: "Zenith Americano", price: 6.00, img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=400", desc: "Filtered Purity" }
    ];

    let cart = JSON.parse(localStorage.getItem('aura_brew_cart')) || {};
    let activeTimers = {};

    // 2. Rendering Logic
    const productGrid = document.getElementById('product-list');
    if (productGrid) {
        products.forEach(p => {
            const div = document.createElement('div');
            div.className = "glass-card group p-6 rounded-[40px] hover:border-amberBrew/40 transition-all duration-700";
            div.setAttribute('data-aos', 'fade-up');
            div.innerHTML = `
                <div class="graydiv relative overflow-hidden rounded-[30px] aspect-square mb-6">
                    <img src="${p.img}" class="w-full h-full object-cover grayscale1 group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110">
                </div>
                <h3 class="text-xl mb-1">${p.name}</h3>
                <p class="text-stone-500 text-[10px] uppercase tracking-widest mb-6">${p.desc}</p>
                <div class="flex justify-between items-center">
                    <span class="text-amberBrew text-xl font-medium">$${p.price.toFixed(2)}</span>
                    <button class="add-to-cart bg-white text-espresso p-4 rounded-2xl hover:bg-amberBrew transition-all duration-300" data-id="${p.id}"><i data-lucide="plus"></i></button>
                </div>
            `;
            productGrid.appendChild(div);
        });
    }

    lucide.createIcons();

    // 3. Basket Logic
    const basketItems = document.getElementById('basket-items');
    const basketCount = document.getElementById('basket-count');
    const basketTotal = document.getElementById('basket-total');
    const basketDrawer = document.getElementById('basket-drawer');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const openBasketBtn = document.getElementById('open-basket');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (openBasketBtn) {
        openBasketBtn.onclick = (e) => {
            e.stopPropagation();
            basketDrawer.style.right = '0';
        };
    }
    
    if (document.getElementById('close-basket')) document.getElementById('close-basket').onclick = () => basketDrawer.style.right = '-100%';
    if (document.getElementById('open-menu')) document.getElementById('open-menu').onclick = () => mobileDrawer.style.left = '0';
    if (document.getElementById('close-menu')) document.getElementById('close-menu').onclick = () => mobileDrawer.style.left = '-100%';

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart');
        if (btn) addToCart(btn.dataset.id);

        if (basketDrawer && (basketDrawer.style.right === '0px' || basketDrawer.style.right === '0')) {
            const clickedInsideBasket = basketDrawer.contains(e.target);
            const clickedOpenBtn = openBasketBtn ? openBasketBtn.contains(e.target) : false;
            const isInternalAction = e.target.closest('button') || e.target.closest('input') || e.target.hasAttribute('onclick');
            
            if (!clickedInsideBasket && !clickedOpenBtn && !isInternalAction) {
                basketDrawer.style.right = '-100%';
            }
        }
    });

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            let invalidContainers = [];
            
            Object.keys(cart).forEach(id => {
                if (!cart[id].isUndoMode) {
                    const parsed = parseInt(cart[id].qty, 10);
                    if (cart[id].qty === '' || isNaN(parsed) || parsed <= 0) {
                        invalidContainers.push(id);
                    }
                }
            });

            if (invalidContainers.length > 0) {
                e.preventDefault();
                
                const randomId = invalidContainers[Math.floor(Math.random() * invalidContainers.length)];
                const randomTargetRow = document.getElementById(`item-container-${randomId}`);
                
                if (randomTargetRow) {
                    randomTargetRow.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest'
                    });
                }

                invalidContainers.forEach(id => {
                    const targetRow = document.getElementById(`item-container-${id}`);
                    if (targetRow) {
                        targetRow.classList.remove('animate-shake');
                        targetRow.classList.add('error-glow');
                        void targetRow.offsetWidth; 
                        targetRow.classList.add('animate-shake');

                        setTimeout(() => {
                            targetRow.classList.remove('animate-shake');
                        }, 400);
                    }
                });
            }
        });
    }

    function addToCart(id) {
        if (activeTimers[id]) {
            clearInterval(activeTimers[id]);
            delete activeTimers[id];
        }
        
        if (cart[id]) {
            let currentQty = parseInt(cart[id].qty, 10);
            if (isNaN(currentQty) || currentQty <= 0 || cart[id].isUndoMode) {
                cart[id].qty = 1; 
                delete cart[id].isUndoMode;
            } else {
                cart[id].qty++;
            }
        } else {
            cart[id] = { ...products.find(p => p.id == id), qty: 1 };
        }

        const clickedBtn = document.querySelector(`.add-to-cart[data-id="${id}"]`);
        if (clickedBtn) {
            const originalHTML = clickedBtn.innerHTML;
            const currentWidth = clickedBtn.offsetWidth;
            const currentHeight = clickedBtn.offsetHeight;
            
            clickedBtn.style.width = `${currentWidth}px`;
            clickedBtn.style.height = `${currentHeight}px`;
            clickedBtn.style.display = 'inline-flex';
            clickedBtn.style.alignItems = 'center';
            clickedBtn.style.justifyContent = 'center';

            clickedBtn.classList.add('btn-success-state');
            clickedBtn.innerHTML = '✓';
            
            setTimeout(() => {
                clickedBtn.classList.remove('btn-success-state');
                clickedBtn.innerHTML = originalHTML;
                clickedBtn.style.width = '';
                clickedBtn.style.height = '';
                clickedBtn.style.display = '';
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }, 600);
        }

        const headerBasket = document.getElementById('open-basket');
        if (headerBasket) {
            headerBasket.classList.remove('animate-basket-bounce');
            void headerBasket.offsetWidth; 
            headerBasket.classList.add('animate-basket-bounce');
            
            setTimeout(() => {
                headerBasket.classList.remove('animate-basket-bounce');
            }, 550);
        }

        updateUI();
    }

    window.updateQty = (id, d) => {
        if (!cart[id]) return;
        
        let currentQty = parseInt(cart[id].qty, 10);
        if (isNaN(currentQty) || currentQty < 0) currentQty = 0;

        if (currentQty <= 1 && d === -1) {
            triggerUndoState(id);
            return;
        }

        const nextQty = currentQty + d;
        
        if (nextQty <= 0) {
            cart[id].qty = 0;
            showInlineError(id, "Quantity must be at least 1");
            updateUI();
        } else {
            cart[id].qty = nextQty;
            hideInlineError(id);
            updateUI();
        }
    }

    window.handleQtyInput = (id, value) => {
        if (!cart[id]) return;
        
        cart[id].qty = value;
        const parsedValue = parseInt(value, 10);
        const minusBtn = document.getElementById(`minus-btn-${id}`);
        const targetRow = document.getElementById(`item-container-${id}`);
        
        if (minusBtn) {
            if (isNaN(parsedValue) || parsedValue <= 1) {
                minusBtn.innerHTML = `<i data-lucide="trash-2" class="w-3.5 h-3.5 text-red-400/80 hover:text-red-400"></i>`;
            } else {
                minusBtn.innerHTML = `<i data-lucide="minus" class="w-3 h-3"></i>`;
            }
            lucide.createIcons();
        }

        if (value === '' || isNaN(parsedValue) || parsedValue <= 0) {
            showInlineError(id, "Quantity must be at least 1");
            if (targetRow) targetRow.classList.add('error-glow');
        } else {
            hideInlineError(id);
            if (targetRow) targetRow.classList.remove('error-glow');
        }
        
        syncCardTotals();
    }

    window.validateBlankQty = (id) => {
        if (!cart[id]) return;
        const parsed = parseInt(cart[id].qty, 10);
        if (cart[id].qty === '' || isNaN(parsed) || parsed <= 0) {
            showInlineError(id, "Quantity must be at least 1");
        }
    }

    function showInlineError(id, msg) {
        const errContainer = document.getElementById(`qty-error-${id}`);
        if (errContainer) {
            errContainer.innerText = msg;
            errContainer.classList.remove('hidden');
        }
        toggleCheckoutLockedState(true);
    }

    function hideInlineError(id) {
        const errContainer = document.getElementById(`qty-error-${id}`);
        if (errContainer) errContainer.classList.add('hidden');
        
        const visibleErrors = document.querySelectorAll('.qty-error-msg:not(.hidden)');
        if (visibleErrors.length === 0) {
            toggleCheckoutLockedState(false);
        }
    }

    function toggleCheckoutLockedState(shouldLock) {
        if (!checkoutBtn) return;
        if (shouldLock) {
            checkoutBtn.classList.add('opacity-40', 'cursor-not-allowed', 'border-red-500/20');
            checkoutBtn.innerHTML = 'Proceed to Checkout';
        } else {
            checkoutBtn.classList.remove('opacity-40', 'cursor-not-allowed', 'border-red-500/20');
            checkoutBtn.innerHTML = 'Proceed to Checkout';
        }
    }

    function buildUndoRowHTML(item) {
        const strokeCircumference = 56;
        const totalDuration = 5.0;
        const pct = Math.max(0, item.timeLeft / totalDuration);
        const currentOffset = strokeCircumference - (pct * strokeCircumference);

        return `
            <div class="flex justify-between items-center bg-white/[0.02] p-4 rounded-2xl border border-dashed border-white/10 text-stone-400 text-xs w-full">
                <div class="flex items-center gap-3">
                    <div class="relative w-6 h-6 flex items-center justify-center">
                        <svg class="timer-svg w-6 h-6 absolute transform -rotate-90" viewBox="0 0 20 20">
                            <circle cx="10" cy="10" r="9" stroke="rgba(255,255,255,0.05)" stroke-width="2" fill="transparent"/>
                            <circle id="timer-circle-${item.id}" cx="10" cy="10" r="9" stroke="#D9A05B" stroke-width="2" fill="transparent" stroke-linecap="round" stroke-dasharray="${strokeCircumference}" stroke-dashoffset="${currentOffset}"/>
                        </svg>
                        <span id="timer-text-${item.id}" class="text-[10px] font-bold text-white z-10">${Math.ceil(item.timeLeft)}</span>
                    </div>
                    <span class="italic font-light">${item.name} removed.</span>
                </div>
                <button onclick="undoRemoval(${item.id})" class="text-amberBrew hover:text-white transition-colors underline font-medium tracking-wide uppercase text-[10px]">Undo</button>
            </div>
        `;
    }

    function startTimerInterval(id) {
        if (activeTimers[id]) return;

        const strokeCircumference = 56;
        const totalDuration = 5.0;
        const intervalStep = 100;

        activeTimers[id] = setInterval(() => {
            if (!cart[id] || !cart[id].isUndoMode) {
                clearInterval(activeTimers[id]);
                delete activeTimers[id];
                return;
            }

            cart[id].timeLeft -= (intervalStep / 1000);

            const textEl   = document.getElementById(`timer-text-${id}`);
            const circleEl = document.getElementById(`timer-circle-${id}`);

            if (textEl)   textEl.innerText = Math.ceil(cart[id].timeLeft);
            if (circleEl) {
                const pct    = Math.max(0, cart[id].timeLeft / totalDuration);
                const offset = strokeCircumference - (pct * strokeCircumference);
                circleEl.style.strokeDashoffset = offset;
            }

            if (cart[id].timeLeft <= 0) {
                clearInterval(activeTimers[id]);
                delete activeTimers[id];

                const containerNode = document.getElementById(`item-container-${id}`);
                if (containerNode) {
                    containerNode.classList.add('collapsed');
                    setTimeout(() => {
                        containerNode.remove();
                        delete cart[id];
                        localStorage.setItem('aura_brew_cart', JSON.stringify(cart));
                        checkBasketEmptyState();
                    }, 500);
                } else {
                    delete cart[id];
                    localStorage.setItem('aura_brew_cart', JSON.stringify(cart));
                    checkBasketEmptyState();
                }
            }
        }, intervalStep);
    }

    function triggerUndoState(id) {
        if (activeTimers[id]) {
            clearInterval(activeTimers[id]);
            delete activeTimers[id];
        }

        cart[id].qty = 0;
        cart[id].isUndoMode = true;
        cart[id].timeLeft = 5.0; 

        syncCardTotals();
        hideInlineError(id);

        let containerNode = document.getElementById(`item-container-${id}`);
        if (containerNode) {
            containerNode.innerHTML = buildUndoRowHTML(cart[id]);
            containerNode.classList.remove('error-glow');
            startTimerInterval(id);
        } else {
            updateUI();
        }
    }

    window.clearEntireBasket = () => {
        Object.keys(cart).forEach(id => {
            if (!cart[id].isUndoMode) {
                triggerUndoState(id);
            }
        });
        const clearBtnContainer = document.getElementById('clear-basket-container');
        if (clearBtnContainer) clearBtnContainer.remove();
    }

    function checkBasketEmptyState() {
        const structuralItems = Object.values(cart).filter(item => !item.isUndoMode);
        if (structuralItems.length === 0 && Object.keys(activeTimers).length === 0) {
            basketItems.innerHTML = '<p id="empty-basket-msg" class="text-stone-500 italic text-sm text-center py-20">No extractions selected.</p>';
            const clearBtnContainer = document.getElementById('clear-basket-container');
            if (clearBtnContainer) clearBtnContainer.remove();
        }
    }

    window.undoRemoval = (id) => {
        if (activeTimers[id]) {
            clearInterval(activeTimers[id]);
            delete activeTimers[id];
        }
        if (!cart[id]) return;
        delete cart[id].isUndoMode;
        delete cart[id].timeLeft;
        cart[id].qty = 1;
        updateUI();
    }

    function syncCardTotals() {
        localStorage.setItem('aura_brew_cart', JSON.stringify(cart));
        let t = 0, c = 0;
        let anyInvalid = false;

        Object.values(cart).forEach(item => {
            if (item.isUndoMode) return;
            const num = parseInt(item.qty, 10);
            if (isNaN(num) || num <= 0) {
                anyInvalid = true;
                return;
            }
            t += item.price * num;
            c += num;
        });

        basketCount.innerText = c;
        basketTotal.innerText = `$${t.toFixed(2)}`;
        toggleCheckoutLockedState(anyInvalid);
    }

    function updateUI() {
        localStorage.setItem('aura_brew_cart', JSON.stringify(cart));

        let t = 0, c = 0;
        let hasErrors = false;
        
        const cartEntries = Object.values(cart);
        const structuralItems = cartEntries.filter(item => !item.isUndoMode);
        
        // If the cart data structure is completely empty, show empty message and stop
        if (cartEntries.length === 0) {
            basketItems.innerHTML = '<p id="empty-basket-msg" class="text-stone-500 italic text-sm text-center py-20">No extractions selected.</p>';
            const clearBtnContainer = document.getElementById('clear-basket-container');
            if (clearBtnContainer) clearBtnContainer.remove();
            basketCount.innerText = '0';
            basketTotal.innerText = '$0.00';
            toggleCheckoutLockedState(false);
            return;
        }

        // --- FIXED STATE HANDLER ---
        // Handles switching between empty text state and your structural item container markup smoothly
        if (structuralItems.length === 0 && Object.keys(activeTimers).length === 0) {
            basketItems.innerHTML = '<p id="empty-basket-msg" class="text-stone-500 italic text-sm text-center py-20">No extractions selected.</p>';
            basketCount.innerText = '0';
            basketTotal.innerText = '$0.00';
            toggleCheckoutLockedState(false);
            return;
        } else {
            const emptyMsg = document.getElementById('empty-basket-msg');
            if (emptyMsg) {
                emptyMsg.remove();
            }
        }

        // Manage the Clear Basket button dynamically
        let clearBtnContainer = document.getElementById('clear-basket-container');
        if (structuralItems.length > 0) {
            if (!clearBtnContainer) {
                clearBtnContainer = document.createElement('div');
                clearBtnContainer.id = "clear-basket-container";
                clearBtnContainer.className = "flex justify-end mb-2 w-full";
                clearBtnContainer.innerHTML = `
                    <button onclick="clearEntireBasket()" class="text-stone-400 hover:text-white transition-colors text-[11px] font-semibold tracking-wider uppercase bg-white/5 border border-white/5 px-3 py-1.5 rounded-xl hover:bg-white/10 flex items-center gap-1.5 transition-all">
                        <i data-lucide="trash-2" class="w-3 h-3"></i> Clear Basket
                    </button>
                `;
                basketItems.prepend(clearBtnContainer);
            }
        } else if (clearBtnContainer) {
            clearBtnContainer.remove();
        }

        // Build or Update rows individually
        cartEntries.forEach(item => {
            let wrapper = document.getElementById(`item-container-${item.id}`);
            
            // Keep countdown timers running smoothly without re-rendering their wrappers
            if (wrapper && item.isUndoMode) {
                return; 
            }

            const itemQtyNum = parseInt(item.qty, 10);
            const isQtyValid = !isNaN(itemQtyNum) && itemQtyNum > 0;

            if (isQtyValid) {
                t += item.price * itemQtyNum; 
                c += itemQtyNum;
            } else {
                hasErrors = true;
            }

            if (!wrapper) {
                wrapper = document.createElement('div');
                wrapper.id = `item-container-${item.id}`;
                basketItems.appendChild(wrapper);
            }

            wrapper.className = `basket-item-container mb-3 transition-all duration-300 rounded-2xl ${!isQtyValid ? 'error-glow' : ''}`;

            if (item.isUndoMode) {
                wrapper.innerHTML = buildUndoRowHTML(item);
            } else {
                const minusActionIcon = (!isQtyValid || itemQtyNum <= 1) 
                    ? `<i data-lucide="trash-2" class="w-3.5 h-3.5 text-red-400/80 hover:text-red-400"></i>` 
                    : `<i data-lucide="minus" class="w-3 h-3"></i>`;
                
                wrapper.innerHTML = `
                    <div class="flex flex-col gap-1 bg-white/[0.03] p-3 rounded-2xl border border-white/5">
                        <div class="flex gap-4 items-center">
                            <img src="${item.img}" class="w-16 h-16 rounded-xl object-cover grayscale1">
                            <div class="flex-1">
                                <h4 class="text-sm font-medium">${item.name}</h4>
                                <p class="text-amberBrew text-xs">$${item.price.toFixed(2)}</p>
                            </div>
                            <div class="flex items-center gap-2 bg-espresso/50 rounded-xl p-1 border border-white/5">
                                <button id="minus-btn-${item.id}" onclick="updateQty(${item.id},-1)" class="w-8 h-8 flex items-center justify-center hover:text-amberBrew transition-colors">${minusActionIcon}</button>
                                <input id="qty-input-${item.id}" type="number" min="1" value="${item.qty}" oninput="handleQtyInput(${item.id}, this.value)" onblur="validateBlankQty(${item.id})" class="w-12 h-8 bg-transparent text-center text-sm font-semibold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-white">
                                <button onclick="updateQty(${item.id},1)" class="w-8 h-8 flex items-center justify-center hover:text-amberBrew transition-colors"><i data-lucide="plus" class="w-3 h-3"></i></button>
                            </div>
                        </div>
                        <div id="qty-error-${item.id}" class="qty-error-msg ${isQtyValid ? 'hidden' : ''} text-[10px] text-red-400 font-medium tracking-wide text-right mt-1 px-1">Quantity must be at least 1</div>
                    </div>
                `;
            }
        });

        // Clean up items in DOM that have finished animating out completely
        Array.from(basketItems.children).forEach(child => {
            if (child.id === 'clear-basket-container' || child.id === 'empty-basket-msg') return;
            const match = child.id.match(/^item-container-(\d+)$/);
            if (match && !cart[match[1]]) {
                child.remove();
            }
        });
        
        basketCount.innerText = c;
        basketTotal.innerText = `$${t.toFixed(2)}`;
        lucide.createIcons();
        toggleCheckoutLockedState(hasErrors);

        Object.keys(cart).forEach(id => {
            if (cart[id].isUndoMode) {
                startTimerInterval(Number(id));
            }
        });
    }

    updateUI();

    // 4. Sliding Line Navigation Indicator Logic
    const indicator = document.getElementById('nav-indicator');
    
    function moveIndicator(activeLink) {
        if (!indicator || !activeLink) return;
        const width = activeLink.offsetWidth;
        const left = activeLink.offsetLeft;
        
        indicator.style.width = `${width}px`;
        indicator.style.transform = `translateX(${left}px)`;
    }

    setTimeout(() => {
        const initialActive = document.querySelector('.lg\\:flex .nav-item-link.active');
        if (initialActive) moveIndicator(initialActive);
    }, 100);

    window.addEventListener('resize', () => {
        const currentActive = document.querySelector('.lg\\:flex .nav-item-link.active');
        if (currentActive) moveIndicator(currentActive);
    });

    // Page Switching Logic
    document.querySelectorAll('.nav-item-link').forEach(link => {
        link.onclick = (e) => {
            e.preventDefault();
            const target = link.dataset.target.toLowerCase();
            const targetPage = document.getElementById(target);
            if (!targetPage || targetPage.classList.contains('active')) return;

            mobileDrawer.style.left = '-100%';

            const desktopLink = document.querySelector(`.lg\\:flex [data-target="${target}"]`);
            if (desktopLink) {
                document.querySelectorAll('.lg\\:flex .nav-item-link').forEach(n => n.classList.remove('active', 'text-amberBrew'));
                desktopLink.classList.add('active', 'text-amberBrew');
                moveIndicator(desktopLink);
            }

            const currentActivePage = document.querySelector('.page.active');
            
            window.scrollTo({ top: 0, behavior: 'auto' });

            if (currentActivePage) {
                currentActivePage.classList.remove('opacity-100', 'translate-y-0');
                currentActivePage.classList.add('opacity-0', 'translate-y-4');
                
                setTimeout(() => {
                    currentActivePage.classList.add('hidden');
                    currentActivePage.classList.remove('active');
                    
                    targetPage.classList.remove('hidden');
                    targetPage.classList.add('active');
                    
                    setTimeout(() => {
                        targetPage.classList.remove('opacity-0', 'translate-y-4');
                        targetPage.classList.add('opacity-100', 'translate-y-0');
                        
                        setTimeout(() => {
                            AOS.refresh();
                        }, 150);
                    }, 50);
                }, 400); 
            }
        };
    });

    // 5. Contact Form Handling
    const contactForm = document.getElementById('contact-form');
    const contactSubmit = document.getElementById('contact-submit');
    const submitText = document.getElementById('submit-text');
    const formMask = document.getElementById('form-mask');
    const successBlock = document.getElementById('success-block');

    if (contactForm) {
        contactForm.onsubmit = (e) => {
            e.preventDefault();
            contactSubmit.disabled = true;
            contactSubmit.classList.add('cursor-not-allowed');

            submitText.style.opacity = '0';
            setTimeout(() => {
                submitText.innerText = "Sending...";
                submitText.style.opacity = '0.6';
                contactSubmit.classList.add('animate-pulse');
            }, 300);

            setTimeout(() => {
                contactSubmit.classList.remove('animate-pulse');
                submitText.style.opacity = '0';
                
                setTimeout(() => {
                    submitText.innerText = "Sent Successful ✓";
                    submitText.style.opacity = '1';
                    contactSubmit.classList.remove('bg-stone-100');
                    contactSubmit.classList.add('bg-amberBrew');
                }, 300);

                setTimeout(() => {
                    formMask.style.clipPath = 'polygon(0 0, 100% 0, 100% 0, 0 0)';
                    formMask.style.opacity = '0';
                    formMask.style.transform = 'translateY(-20px)';

                    successBlock.classList.remove('pointer-events-none', 'opacity-0', 'scale-95');
                    successBlock.classList.add('opacity-100', 'scale-100');
                }, 600);

                setTimeout(() => {
                    contactForm.reset();
                    successBlock.classList.add('pointer-events-none', 'opacity-0', 'scale-95');
                    successBlock.classList.remove('opacity-100', 'scale-100');

                    formMask.style.clipPath = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
                    formMask.style.opacity = '1';
                    formMask.style.transform = 'translateY(0)';

                    submitText.innerText = "Send Message";
                    contactSubmit.classList.remove('bg-amberBrew', 'cursor-not-allowed');
                    contactSubmit.classList.add('bg-stone-100');
                    contactSubmit.disabled = false;
                }, 6000);

            }, 2000);
        };
    }

    // 6. Loader Removal
    window.onload = () => setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => loader.style.display = 'none', 1000);
        }
    }, 2000);
});