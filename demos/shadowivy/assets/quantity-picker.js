if(!customElements.get("quantity-picker")){class QuantityPicker extends HTMLElement{static observedAttributes=["quantity","loading"];constructor(){super(),this.elInput=null,this.elUpdate=null,this.currentQuantity=Number(this.getAttribute("quantity")),this.min=this.getAttribute("min")?Number(this.getAttribute("min")):0,this.max=this.getAttribute("max")?Number(this.getAttribute("min")):1e3,this.inputName=this.getAttribute("data-name"),this.inputId=this.getAttribute("data-id"),this.inputTitle=this.getAttribute("data-title"),this.render()}render(){this.innerHTML=`
        <button 
          type="button"
          aria-label="Decrease quantity of ${this.inputTitle}"
          data-update="decrease"
          ${this.currentQuantity==this.min?"disabled":""}
        ></button>
        <span role="presentation" class="h5">
          ${this.currentQuantity}
        </span>
        <input 
          type="number"
          id="${this.inputId}"
          name="${this.inputName}"
          value="${this.currentQuantity}"
          min="${this.min}"
          max="${this.max}"
          aria-label="Quantity of ${this.inputTitle}"
          class="visually-hidden"
          data-quantity-input
        />
        <button 
          type="button"
          aria-label="Increase quantity of ${this.inputTitle}"
          data-update="increase"
          ${this.currentQuantity==this.max?"disabled":""}
        ></button>
      `,this.elInput=this.querySelector("[data-quantity-input]"),this.elUpdate=this.querySelectorAll("[data-update]"),this.elUpdate.forEach(el=>el.addEventListener("click",ev=>{ev.preventDefault();const newQuantity=el.getAttribute("data-update")=="increase"?+this.currentQuantity+1:+this.currentQuantity-1;this.setAttribute("quantity",newQuantity)}))}attributeChangedCallback(name,oldValue,newValue){if(name=="quantity")this.currentQuantity=Number(newValue),this.render(),this.elInput.dispatchEvent(new Event("change",{bubbles:!0}));else if(name=="loading"){const shouldDisable=newValue=="true";shouldDisable?this.classList.add("loading"):this.classList.remove("loading"),this.elUpdate.forEach(el=>{el.disabled=shouldDisable})}}}customElements.define("quantity-picker",QuantityPicker)}
//# sourceMappingURL=/cdn/shop/t/3/assets/quantity-picker.js.map?v=178210003693359436311739461055
