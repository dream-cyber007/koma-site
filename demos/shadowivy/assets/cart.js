const endpoints={get:"/cart.json",add:"/cart/add.js",update:"/cart/update.js",change:"/cart/change.js"},fetchCart=(shouldOpen=!0)=>{fetch(endpoints.get).then(response=>response.json()).then(data=>{const elToggles=document.querySelectorAll("cart-toggle"),elCounts=document.querySelectorAll("[data-cart-count]"),elDrawer=document.querySelector("cart-drawer");return elToggles.forEach(el=>el.setAttribute("count",data.item_count)),elCounts.forEach(el=>el.innerHTML=`(${data.item_count})`),shouldOpen&&elDrawer.setAttribute("open",!0),window.cart=data,window.renderCart(),data}).catch(err=>(console.log(err),err))},postCart=async(data,endpoint)=>{const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}),json=await response.json();return response.ok&&fetchCart(),json};window.addToCart=data=>postCart(data,endpoints.add),window.updateCart=data=>postCart(data,endpoints.update);const formatMoney=(number,precision=2,thousands=",",decimal=".")=>{if(isNaN(number)||number==null)return 0;precision==0&&number/100%1!=0?number=(number/100).toFixed(2):number=(number/100).toFixed(precision);const{active:activeCurrency}=window.Shopify.currency,currencySymbol=window.currencies&&window.currencies[activeCurrency]?window.currencies[activeCurrency]:"$";let parts=number.split("."),dollars=parts[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g,`${currencySymbol}1`+thousands),cents=parts[1]?decimal+parts[1]:"";return`${currencySymbol}${dollars+cents}`};class CartDrawer extends PopupModal{constructor(){super(),this.open=this.getAttribute("open")=="true",this.elContent=this.querySelector("[data-content]"),this.elEmpty=this.querySelector("[data-empty]"),this.elCta=this.querySelector("[data-cta]"),this.elClose=this.querySelectorAll("[data-close]"),this.elClose.forEach(el=>el.addEventListener("click",this.toggleDrawer.bind(this))),fetchCart(!1),window.toggleCart=this.toggleDrawer.bind(this),window.renderCart=this.renderCart.bind(this)}renderCart(){window.cart.item_count==0?(this.elContent.innerHTML="",this.elContent.appendChild(this.elEmpty.content.cloneNode(!0))):(this.elContent.innerHTML=this.itemsTemplate(),this.elCta&&this.querySelector("[data-cta-wrapper]").appendChild(this.elCta.content.cloneNode(!0))),this.querySelectorAll("quantity-picker").forEach(el=>{el.addEventListener("change",ev=>{const data={updates:{[el.dataset.id]:el.querySelector("input").value}};el.setAttribute("loading",!0),window.updateCart(data).then(response=>{el.setAttribute("loading",!1)})})})}itemsTemplate(){return`
      <ul class="cart-drawer--items">
        ${window.cart.items.map(item=>{const producer=item.properties?item.properties._producer:"",hasCap=item.selling_plan_allocation&&item.selling_plan_allocation.compare_at_price>item.final_price;return`
            <li class="cart-drawer--item">
              <div class="cart-drawer--item-info">
                <div class="cart-drawer--item-header">
                  <h3 class="cart-drawer--item-title h4">
                    ${item.product_title}
                  </h3>
                  <p class="cart-drawer--item-details">
                    ${producer?`
                      <span class="cart-drawer--item-producer">
                        ${producer}
                      </span>`:""} 
                    ${item.variant_title?`<span class="cart-drawer--item-variant">
                        ${item.variant_title}
                      </span>`:""}
                    ${item.selling_plan_allocation?`<span class="cart-drawer--item-subscription">
                        Delivered ${item.selling_plan_allocation.selling_plan.name}
                      </span>`:""}
                  </p>
                </div>
                <div class="cart-drawer--item-actions">
                  <strong class="cart-drawer--item-price h5">
                    ${hasCap?`<s>${formatMoney(item.selling_plan_allocation.compare_at_price*item.quantity)}</s> `:""}${formatMoney(item.final_line_price)}
                  </strong>
                  <quantity-picker
                    quantity="${item.quantity}"
                    data-name="updates[]"
                    data-id="${item.key}"
                    data-title="${item.title}"
                    class="cart-drawer--quantity"
                  ></quantity-picker>
                </div>
              </div>
              <div class="cart-drawer--item-image">
                <figure class="transparent h5">
                  <img 
                    src="${item.image}"
                    width="190"
                    height="226"
                    alt="An image of ${item.title}"
                    class="cover loaded"
                  />
                </figure>
                <a href="${item.url}">
                  View more information about ${item.title}
                </a>
              </div>
            </li>
          `}).join("")}
      </ul>
      ${this.elCta?'<div class="cart-drawer--cta-filled" data-cta-wrapper></div>':""}
      <form 
        id="cart-form"
        action="/cart"
        method="post"
        class="cart-drawer--form"
      >
        <input type="hidden" value="checkout" name="checkout" />
        <button type="submit" class="cart-drawer--submit btn--cart">
          Check Out
        </button>
      </form>
    `}toggleDrawer(ev){ev&&ev.preventDefault(),this.open=!this.open,this.setAttribute("open",this.open)}}customElements.define("cart-drawer",CartDrawer);
//# sourceMappingURL=/cdn/shop/t/3/assets/cart.js.map?v=144788564578000274911739461053
