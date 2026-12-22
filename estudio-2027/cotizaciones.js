var CZ_HTML=`<div id="czRoot">

<!-- ================= TOPBAR ================= -->
<div class="topbar">
  <div class="brand">
    <img src="${LOGO_ICON}" alt="Ghost Print" class="brand-logo-img">
    <div class="brand-text">
      <div class="t1">Ghost Print</div>
      <div class="t2">Generador de Presupuestos &amp; Notas de Entrega</div>
    </div>
  </div>
  <div class="actions">
    <button class="btn-outline" onclick="CZ.openSettings()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 15a3 3 0 100-6 3 3 0 000 6z"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
      Datos &amp; Config
    </button>
    <button class="btn-outline" onclick="CZ.openHistoryModal()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      Historial
    </button>
    <button class="btn-ghost" onclick="CZ.manualSave()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
      Guardar
    </button>
    <button class="btn-ghost" onclick="CZ.newQuote()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v16m8-8H4"/></svg>
      Nuevo
    </button>
    <button class="btn-ghost" onclick="CZ.downloadImage()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
      Descargar Imagen
    </button>
    <button class="btn-primary" onclick="CZ.downloadPDF()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
      Imprimir / PDF
    </button>
    <label class="gp-send-work" id="gpDocTallerLabel"><input type="checkbox" id="gpDocTaller" checked> Crear pedido al registrar la venta</label>
    <button class="btn-primary" id="btnRegisterSale" onclick="CZ.registerAsSale()" style="background:linear-gradient(135deg,#10B981 0%,#059669 100%);box-shadow:0 4px 15px rgba(16,185,129,.35);">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
      Registrar como Venta
    </button>
  </div>
</div>

<div class="mobile-tabs">
  <button type="button" class="on" id="tabBtnForm" onclick="CZ.showTab('form')">&#9998; Formulario</button>
  <button type="button" id="tabBtnPreview" onclick="CZ.showTab('preview')">&#128065; Vista Previa</button>
</div>

<div class="layout" id="czLayout">
  <!-- ================= FORM PANEL ================= -->
  <div class="panel">

    <div class="field-group">
      <h3>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        Tipo de Documento
      </h3>
      <div class="row2" id="docTypeToggle">
        <button type="button" class="btn-primary" id="btnTypeQuote" onclick="CZ.setDocType('presupuesto')" style="width:100%; justify-content:center;">Presupuesto</button>
        <button type="button" class="btn-outline" id="btnTypeDelivery" onclick="CZ.setDocType('entrega')" style="width:100%; justify-content:center;">Nota de Entrega</button>
      </div>
    </div>

    <div class="field-group">
      <h3 id="docNumberHeading">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        Detalles del Documento
      </h3>
      <div class="row2">
        <div>
          <label style="display:flex; justify-content:space-between; align-items:center;">
            <span>Número Correlativo</span>
          </label>
          <input type="text" id="quoteNumber" oninput="CZ.render()" placeholder="0001">
        </div>
        <div>
          <label style="display:flex; justify-content:space-between; align-items:center;">
            <span>Fecha de Emisión</span>
            <span onclick="CZ.setToday()" style="cursor:pointer; font-size:10.5px; color:var(--gp-orange); font-weight:700; text-decoration:underline;">Hoy</span>
          </label>
          <input type="date" id="quoteDate" oninput="CZ.render()">
        </div>
      </div>
      <div id="validityField">
        <label>Válido por (días)</label>
        <input type="number" id="quoteValidity" value="8" min="0" oninput="CZ.render()">
      </div>
      <div id="referenceField" style="display:none;">
        <label>Referencia / Orden de Compra (opcional)</label>
        <input type="text" id="quoteReference" placeholder="Referencia de la orden de compra" oninput="this.dataset.automatica='no'; CZ.render()">
      </div>
    </div>

    <div class="field-group">
      <h3>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        Datos del Cliente
      </h3>
      <label>Nombre del Cliente / Contacto</label>
      <input type="text" id="clientName" list="clientNameList" placeholder="Nombre completo" autocomplete="off" oninput="CZ.render(); CZ.autoFillClient(this.value);">
      <datalist id="clientNameList"></datalist>
      <div class="row2">
        <div>
          <label>Empresa / Razón Social</label>
          <input type="text" id="clientCompany" placeholder="Nombre de la empresa" oninput="CZ.render()">
        </div>
        <div>
          <label>RIF / C.I. (Opcional)</label>
          <input type="text" id="clientId" placeholder="Ej: J-12345678-9" oninput="CZ.render()">
        </div>
      </div>
      <div class="row2">
        <div>
          <label>Teléfono / WhatsApp</label>
          <input type="tel" id="clientPhone" placeholder="0412-0000000" oninput="CZ.render()">
        </div>
        <div>
          <label>Correo Electrónico</label>
          <input type="email" id="clientEmail" placeholder="cliente@correo.com" oninput="CZ.render()">
        </div>
      </div>
    </div>

    <div class="field-group">
      <h3>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
        Productos &amp; Servicios
      </h3>
      <select id="czCatPick" onchange="CZ.addFromCatalog(this.value)" style="width:100%;margin-bottom:10px;padding:11px 12px;border-radius:10px;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.14);font-size:13px"><option value="">+ Agregar producto del catalogo</option></select>
      <div id="productList"></div>
      <button class="add-row" onclick="CZ.addProduct()">+ Agregar Producto o Servicio</button>
    </div>

    <div class="field-group" id="totalsGroup">
      <h3>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
        Configuración de Totales
      </h3>
      <div class="check-row" id="showPricesField" style="display:none; margin-bottom:10px;">
        <input type="checkbox" id="showPrices" checked onchange="CZ.render()">
        <label for="showPrices">Mostrar precios en la Nota de Entrega</label>
      </div>
      <div class="row3">
        <div>
          <label>Moneda</label>
          <input type="text" id="currency" value="$" oninput="CZ.render()">
        </div>
        <div>
          <label>Descuento (%)</label>
          <input type="number" id="discountPct" value="0" min="0" max="100" oninput="CZ.render()">
        </div>
        <div>
          <label>IVA (%)</label>
          <input type="number" id="taxPct" value="0" min="0" max="100" oninput="CZ.render()">
        </div>
      </div>
      <div class="row2" style="margin-top:10px;">
        <div class="check-row">
          <input type="checkbox" id="useDiscount" onchange="CZ.render()">
          <label for="useDiscount">Aplicar Descuento</label>
        </div>
        <div class="check-row">
          <input type="checkbox" id="useTax" onchange="CZ.render()">
          <label for="useTax">Aplicar IVA</label>
        </div>
      </div>
    </div>

    <div class="field-group">
      <h3>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        Condiciones Comerciales &amp; Pago
      </h3>
      <textarea id="notes" rows="4" placeholder="Ej: Precios sujetos a cambio sin previo aviso. Se requiere 50% de anticipo para iniciar producción. Tiempos de entrega: 2 a 4 días hábiles." oninput="CZ.render()"></textarea>
      <div class="check-row">
        <input type="checkbox" id="showSignatures" checked onchange="CZ.render()">
        <label for="showSignatures">Mostrar líneas de firma al final</label>
      </div>
    </div>

  </div>

  <!-- ================= PREVIEW PANEL ================= -->
  <div class="preview-wrap">
    
    <div class="preview-info">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
      <span>Formato Limpio con <strong>Marca de Agua Morada &amp; Naranja</strong> (Carta 8.5" × 11")</span>
    </div>

    <!-- DOCUMENT CAPTURE (EXACT 8.5 x 11 in) -->
    <div id="docCapture">
      
      <!-- Subtle Watermark Background: Soft Purple & Orange Organic Lines -->
      <svg class="doc-bg-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 816 1056" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wmPurple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#563f8d" stop-opacity="0.045"/>
            <stop offset="60%" stop-color="#7b5bc7" stop-opacity="0.035"/>
            <stop offset="100%" stop-color="#563f8d" stop-opacity="0.015"/>
          </linearGradient>
          <linearGradient id="wmOrange" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#f37421" stop-opacity="0.04"/>
            <stop offset="50%" stop-color="#ff9e42" stop-opacity="0.025"/>
            <stop offset="100%" stop-color="#f37421" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.75">
          <g stroke="url(#wmPurple)" stroke-width="0.8">
            <path d="M-60,760 C80,680 220,750 260,890 C290,980 250,1070 140,1110 C40,1150 -30,1080 -60,960 Z"/>
            <path d="M-80,710 C90,610 260,690 310,860 C350,970 300,1090 170,1140 C40,1190 -50,1100 -90,940 Z"/>
            <path d="M-100,660 C100,540 300,630 360,830 C410,960 350,1110 200,1170 C50,1220 -70,1120 -110,920 Z"/>
            <path d="M540,710 C470,650 540,560 630,590 C700,620 690,730 610,770 C540,810 500,760 540,710 Z"/>
            <path d="M480,680 C380,600 480,450 650,500 C760,540 750,760 640,830 C530,890 440,820 480,680 Z"/>
            <path d="M420,650 C290,530 440,320 690,400 C830,460 830,780 680,900 C530,990 330,910 420,650 Z"/>
            <path d="M360,620 C200,460 400,200 730,300 C900,370 900,810 720,960 C530,1080 240,990 360,620 Z"/>
            <path d="M880,760 C780,700 680,790 660,900 C640,970 680,1040 770,1070 C820,1090 870,1070 890,1040"/>
            <path d="M890,690 C760,620 640,730 610,870 C590,970 650,1070 760,1110 C830,1140 880,1100 910,1060"/>
          </g>
          <g stroke="url(#wmOrange)" stroke-width="0.7">
            <path d="M-40,430 C140,340 330,460 420,640 C470,750 430,900 290,990 C120,1080 -30,970 -70,790 Z"/>
            <path d="M-20,490 C160,390 350,510 440,690 C490,800 440,950 310,1030 C150,1110 -10,1020 -50,840 Z"/>
            <path d="M300,610 C160,470 350,200 690,300 C850,360 860,760 690,910 C530,1010 280,910 300,610 Z"/>
            <path d="M870,210 C780,150 660,220 630,350 C610,440 660,530 750,570 C810,590 860,560 880,530"/>
            <path d="M860,130 C760,70 620,140 590,280 C570,380 630,480 720,530 C790,560 850,530 870,480"/>
          </g>
        </g>
      </svg>

      <!-- Printable Inner Container -->
      <div class="doc-inner">

        <!-- Top Accent Bar: Purple to Orange Gradient -->
        <div class="doc-top-bar"></div>

        <!-- Header: Official Logo + Company Info on Left, Title + Correlative on Right -->
        <div class="doc-header">
          
          <div class="doc-logo-block">
            <img id="docLogoImg" src="${LOGO}" alt="Ghost Print" class="doc-official-logo">
            <div class="doc-company-meta" id="docCompanyMeta">
              <!-- Injected via JS -->
            </div>
          </div>

          <div class="doc-title-block">
            <div class="doc-kicker-badge" id="docKicker">PRESUPUESTO</div>
            <div class="doc-number-wrap">
              <div class="doc-number-label">NÚMERO</div>
              <div class="doc-number-val" id="docNumber">N.° 0001</div>
            </div>
            <div class="doc-date-meta" id="docDateMeta">
              <!-- Injected via JS -->
            </div>
          </div>

        </div>

        <!-- Client & Contact Cards with Brand Accents -->
        <div class="doc-client-grid">
          <div class="doc-card">
            <div class="lbl">
              <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Cliente / Facturado A
            </div>
            <div class="val-main" id="docClientName">—</div>
            <div class="val-sub" id="docClientSub">—</div>
          </div>
          <div class="doc-card card-contact">
            <div class="lbl">
              <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
              Contacto &amp; Referencia
            </div>
            <div class="val-main" id="docContactMain">—</div>
            <div class="val-sub" id="docContactSub">—</div>
          </div>
        </div>

        <!-- Items Table with Purple Gradient & Orange Bottom Border -->
        <div class="table-wrap">
          <table class="items">
            <thead>
              <tr id="docItemsHead">
                <th>Descripción del Producto / Servicio</th>
                <th>Cant.</th>
                <th>P. Unit.</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody id="docItems">
              <!-- Rendered items -->
            </tbody>
          </table>
        </div>

        <!-- Bottom Grid: Notes/Terms + Totals -->
        <div class="doc-bottom-grid">
          
          <div class="doc-notes-box" id="docNotesBox">
            <div class="lbl">Condiciones Comerciales &amp; Pago</div>
            <div class="doc-notes-content" id="docNotes"></div>
          </div>

          <div class="totals-box" id="docTotalsWrap">
            <div id="docTotalsList">
              <!-- Rendered totals -->
            </div>
            <div class="totals-grand">
              <span>TOTAL</span>
              <span class="amt" id="docGrandTotal">$0.00</span>
            </div>
          </div>

        </div>

        <!-- Signatures Section -->
        <div class="doc-signatures" id="docSignatures">
          <div class="sig">
            <div class="ln"></div>
            <div class="lbl" id="lblSigIssuer">Por Ghost Print (Firma y Sello)</div>
          </div>
          <div class="sig">
            <div class="ln"></div>
            <div class="lbl">Recibido Conforme (Nombre, Firma y C.I.)</div>
          </div>
        </div>

        <!-- Footer with Contact Numbers, Instagram & Slogan -->
        <div class="doc-footer">
          <div class="doc-footer-left" id="docFooterLeft">
            <span>Ghost Print</span>
            <span>·</span>
            <span class="phones" id="docFooterPhone"></span>
            <span>·</span>
            <span class="ig-footer-tag" id="docFooterIg">
              <svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke-width="2"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke-width="2"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke-width="2.5" stroke-linecap="round"></line></svg>
              
            </span>
          </div>
          <div class="doc-footer-right" id="docFooterNotice">
            ¡Gracias por confiar en nuestro trabajo! · Documento generado electrónicamente
          </div>
        </div>

      </div>

    </div>

  </div>
</div>

<!-- ================= SETTINGS & CONFIG MODAL ================= -->
<div class="modal-bg" id="settingsModal">
  <div class="modal">
    <h2>Configuración de la Empresa</h2>
    <div class="sub">Personaliza tus datos de contacto y el correlativo inicial.</div>

    <label>Logotipo Oficial</label>
    <div class="logo-upload">
      <img id="logoPreview" src="${LOGO}" alt="Ghost Print">
      <div>
        <div style="font-size:12.5px; font-weight:700; color:#fff;">Ghost Print Oficial</div>
        <div style="font-size:11px; color:var(--text-dim); margin-top:2px;">Logo morado y naranja con fantasma</div>
        <button type="button" class="btn-outline" onclick="document.getElementById('logoInput').click()" style="margin-top:6px; font-size:11px; padding:4px 8px;">Cambiar logo</button>
        <input type="file" id="logoInput" accept="image/*" onchange="CZ.handleLogoUpload(event)" style="display:none;">
      </div>
    </div>

    <div class="row2" style="margin-top:12px;">
      <div>
        <label>Nombre de Empresa</label>
        <input type="text" id="companyName" value="Ghost Print">
      </div>
      <div>
        <label>RIF / ID Fiscal</label>
        <input type="text" id="companyTaxId" placeholder="Ej: J-50000000-0">
      </div>
    </div>

    <label>Dirección / Ubicación</label>
    <input type="text" id="companyAddress" value="">

    <div class="row2">
      <div>
        <label>Teléfonos / WhatsApp</label>
        <input type="text" id="companyPhone" value="">
      </div>
      <div>
        <label>Instagram</label>
        <input type="text" id="companyInstagram" value="">
      </div>
    </div>

    <label>Correo Electrónico</label>
    <input type="email" id="companyEmail" value="">

    <hr style="border:none; border-top:1px solid var(--ink-line); margin:18px 0 12px;">

    <h3 style="font-size:12px; text-transform:uppercase; color:var(--gp-orange); margin:0 0 10px;">Control de Correlativo</h3>
    <div class="row2">
      <div>
        <label>Correlativo Presupuestos</label>
        <input type="number" id="settingCounterQuote" value="1" min="1">
        <span style="font-size:10.5px; color:var(--text-dim);">Comienza en 0001</span>
      </div>
      <div>
        <label>Correlativo Notas de Entrega + Ventas/Recibos</label>
        <input type="number" id="settingCounterDelivery" value="1" min="1">
        <span style="font-size:10.5px; color:var(--text-dim);">Comienza en 0001</span>
      </div>
    </div>

    <div class="modal-actions">
      <button class="btn-ghost" onclick="CZ.closeSettings()">Cancelar</button>
      <button class="btn-primary" onclick="CZ.saveSettings()">Guardar Configuración</button>
    </div>
  </div>
</div>

<!-- ================= HISTORY MODAL ================= -->
<div class="modal-bg" id="historyModal">
  <div class="modal" style="max-width:540px;">
    <h2>Historial de Documentos</h2>
    <div class="sub">Documentos guardados en este navegador al descargar imagen o PDF.</div>
    <div id="historyList" style="max-height:360px; overflow-y:auto; margin-bottom:14px;"></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="CZ.closeHistoryModal()">Cerrar</button>
    </div>
  </div>
</div>

<!-- ================= CONFIRM DELETE MODAL ================= -->
<div class="modal-bg" id="confirmModal">
  <div class="modal" style="max-width:360px;">
    <h2>¿Eliminar documento?</h2>
    <div class="sub" id="confirmMsg">Esta acción no se puede deshacer.</div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="CZ.closeConfirm()">Cancelar</button>
      <button class="btn-danger" id="confirmOkBtn">Eliminar</button>
    </div>
  </div>
</div>

<div class="toast" id="toast">
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f37421" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
  <span id="toastMsg">Operación exitosa</span>
</div>

</div>
`;
function rCotizaciones(app){if($("czRoot")&&app.contains($("czRoot"))){if(window._czPrefill&&window.CZ)CZ.applyPrefill();else if(window.CZ&&CZ.refreshCatalog)CZ.refreshCatalog();return;}app.innerHTML=CZ_HTML;CZ.init();}

(function(){
/* ================= UTILS ================= */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/* ================= STORAGE CONTROLLER ================= */
const appStorage = {
  get(key) {
    try {
      const raw = EstudioDatos.storage.getItem('gp_' + key);
      return raw !== null ? JSON.parse(raw) : null;
    } catch(e) { return null; }
  },
  set(key, value) {
    try {
      EstudioDatos.storage.setItem('gp_' + key, JSON.stringify(value));
      return true;
    } catch(e) { return false; }
  },
  delete(key) {
    try {
      EstudioDatos.storage.removeItem('gp_' + key);
      return true;
    } catch(e) { return false; }
  },
  list(prefix) {
    try {
      const keys = [];
      const fullPrefix = 'gp_' + (prefix || '');
      for (let i = 0; i < EstudioDatos.storage.length; i++) {
        const k = EstudioDatos.storage.key(i);
        if (k && k.indexOf(fullPrefix) === 0) keys.push(k.slice(3));
      }
      return keys;
    } catch(e) { return []; }
  }
};

/* ================= DEFAULT EMBEDDED LOGO (reuses GhostPrint admin LOGO) ================= */
  const DEFAULT_LOGO = LOGO;

/* ================= STATE ================= */
let company = {
  name: 'Ghost Print',
  slogan: '',
  address: '',
  phone: '',
  instagram: '',
  taxId: '',
  email: '',
  logo: DEFAULT_LOGO
};

let counters = {
  presupuesto: 1,
  entrega: 1
};

let docType = 'presupuesto'; 
let products = [];
let currentDocId = null;
let linkedVentaId = null;
let docBusy = false;
let clientProfileName = '';

function updateDocumentControls() {
  document.getElementById('quoteNumber').readOnly = !!(linkedVentaId || currentDocId);
  document.getElementById('btnRegisterSale').style.display = linkedVentaId ? 'none' : '';
  document.getElementById('gpDocTallerLabel').style.display = linkedVentaId ? 'none' : '';
  document.getElementById('btnTypeQuote').disabled = !!currentDocId && docType !== 'presupuesto';
  document.getElementById('btnTypeDelivery').disabled = !!currentDocId && docType !== 'entrega';
}
function setOrderReference(value) {
  const field = document.getElementById('quoteReference');
  field.dataset.automatica = value == null ? 'si' : 'no';
  field.value = value == null ? 'OC-' + document.getElementById('quoteNumber').value : value;
}
function formClient() {
  return {
    name: document.getElementById('clientName').value.trim(),
    company: document.getElementById('clientCompany').value.trim(),
    id: document.getElementById('clientId').value.trim(),
    phone: document.getElementById('clientPhone').value.trim(),
    email: document.getElementById('clientEmail').value.trim()
  };
}
function fillClient(client) {
  clientProfileName = String(client.name || '').trim().toUpperCase();
  document.getElementById('clientName').value = client.name || '';
  document.getElementById('clientCompany').value = client.company || '';
  document.getElementById('clientId').value = client.id || '';
  document.getElementById('clientPhone').value = client.phone || '';
  document.getElementById('clientEmail').value = client.email || '';
}

/* Precio unitario: minimo 2 decimales, pero muestra hasta 4 si los hay (0.044 -> 0.044, 5 -> 5.00). */
function fmtUnitPrice(v){
  const x=parseFloat(v)||0;
  let s=x.toFixed(4).replace(/0+$/,'');
  if((s.split('.')[1]||'').length<2)s=x.toFixed(2);
  return s;
}
function formatNumber(num) {
  const n = parseInt(num, 10) || 1;
  return n.toString().padStart(4, '0');
}

/* ================= INITIALIZATION ================= */
function initApp() {
  products = [];
  currentDocId = null;
  linkedVentaId = null;
  docType = 'presupuesto';
  const savedCompany = appStorage.get('company');
  if (savedCompany) company = { ...company, ...savedCompany };

  const savedCounters = appStorage.get('counters');
  if (savedCounters) {
    if (savedCounters.presupuesto !== undefined) counters.presupuesto = parseInt(savedCounters.presupuesto, 10);
    if (savedCounters.entrega !== undefined) counters.entrega = parseInt(savedCounters.entrega, 10);
  }

  if (!document.getElementById('notes').value) {
    document.getElementById('notes').value = 
      '• Precios sujetos a cambio sin previo aviso.\n' +
      '• Se requiere el 50% de anticipo para iniciar producción y 50% restante contra entrega.\n' +
      '• Tiempo estimado de entrega: 2 a 4 días hábiles una vez aprobado el arte.\n' +
      '• Pagos: Pago Móvil / Transferencia / Binance / Efectivo Divisas.';
  }

  newQuote(true);
  renderClientDatalist();
  renderCatalogPicker();
  applyPrefill();
}
/* Datos que llegan desde Vender (venta registrada o carrito) */
function applyPrefill() {
  const pf = window._czPrefill;
  if (!pf) return;
  window._czPrefill = null;
  const type = pf.tipo === 'presupuesto' ? 'presupuesto' : 'entrega';
  const saleKey = pf.ventaId ? 'doc_' + type + '_venta_' + pf.ventaId : null;
  currentDocId = null;
  linkedVentaId = null;
  if (saleKey) {
    const keys = appStorage.list('doc_');
    let savedKey = appStorage.get(saleKey) ? saleKey : keys.find(key => {
      const doc = appStorage.get(key);
      return doc && doc.type === type && String(doc.ventaId) === String(pf.ventaId);
    });
    if (!savedKey && type === 'entrega') {
      const priorKeys = keys.filter(key => {
        const doc = appStorage.get(key);
        if (!doc || doc.type !== type || doc.ventaId || String(doc.number) !== String(pf.numero)) return false;
        const sale = historicalSale(doc);
        return sale && String(sale.id) === String(pf.ventaId);
      });
      if (priorKeys.length === 1) savedKey = priorKeys[0];
    }
    if (savedKey) {
      loadDocument(savedKey, pf);
      return;
    }
  }
  setDocType(type);
  document.getElementById("gpDocTaller").checked = pf.requiereTaller !== false;
  fillClient(pf.clienteDatos || {name: pf.cliente, phone: pf.telefono});
  document.getElementById('quoteDate').value = pf.fecha || today();
  if (pf.numero) document.getElementById('quoteNumber').value = pf.numero;
  setOrderReference(pf.ordenCompra);
  applyTotals(pf.totals || {});
  if (pf.notes != null) document.getElementById('notes').value = pf.notes;
  else if (type === 'entrega') document.getElementById('notes').value = '';
  document.getElementById('showSignatures').checked = pf.showSignatures !== false;
  products = (pf.products && pf.products.length) ? pf.products : [{ desc: '', qty: 1, price: 0 }];
  linkedVentaId = pf.ventaId || null;
  currentDocId = saleKey;
  updateDocumentControls();
  renderProductForm();
  render();
  showToast(linkedVentaId ? 'Nota creada desde la venta N.° ' + pf.numero : 'Presupuesto creado desde el carrito');
}

/* Numeros de presupuestos ya guardados en el historial */
function numerosPresupuesto() {
  const set = {};
  try {
    for (let i = 0; i < EstudioDatos.storage.length; i++) {
      const k = EstudioDatos.storage.key(i);
      if (k && k.indexOf('gp_doc_') === 0) {
        const d = JSON.parse(EstudioDatos.storage.getItem(k));
        if (d && d.type === 'presupuesto') {
          const n = parseInt(String(d.number || '').replace(/\D/g, ''), 10);
          if (n > 0) set[n] = true;
        }
      }
    }
  } catch (e) {}
  return set;
}
function siguientePresupuesto() {
  let mx = 0;
  Object.keys(numerosPresupuesto()).forEach(k => { if (+k > mx) mx = +k; });
  return Math.max(counters.presupuesto || 1, mx + 1);
}
/* Si este documento nuevo trae un numero ya usado, lo cambia solo al siguiente libre. */
function asegurarNumeroLibre() {
  if (linkedVentaId || currentDocId) return;
  if (docType !== 'entrega' && docType !== 'presupuesto') return;
  const num = parseInt(document.getElementById('quoteNumber').value.replace(/\D/g, ''), 10) || 0;
  const used = docType === 'entrega' ? numerosUsados(null) : numerosPresupuesto();
  if (!num || used[num]) {
    const nx = docType === 'entrega' ? siguienteFactura(null) : siguientePresupuesto();
    document.getElementById('quoteNumber').value = formatNumber(nx);
    render();
    showToast('Ese N.° ya estaba usado. Se cambió al ' + formatNumber(nx));
  }
}
function setInitialNumberForCurrentType() {
  /* Nota de Entrega comparte correlativo con Ventas/Recibos (S.facturaCounter),
     para que ambos tipos de documento sigan una misma secuencia sin chocar.
     Presupuesto mantiene su propio correlativo local, sin cambios. */
  /* Siempre el siguiente numero libre (nunca repite uno ya usado). */
  const currentCount = docType === 'entrega'
    ? siguienteFactura(currentDocId)
    : siguientePresupuesto();
  document.getElementById('quoteNumber').value = formatNumber(currentCount);
}

/* ================= DOCUMENT TYPE ================= */
function setDocType(type) {
  if (currentDocId) return;
  docType = type;
  const btnQuote = document.getElementById('btnTypeQuote');
  const btnDelivery = document.getElementById('btnTypeDelivery');
  const validityField = document.getElementById('validityField');
  const referenceField = document.getElementById('referenceField');
  const showPricesField = document.getElementById('showPricesField');
  const docKicker = document.getElementById('docKicker');
  const docNumberHeading = document.getElementById('docNumberHeading');
  const lblSigIssuer = document.getElementById('lblSigIssuer');

  if (type === 'presupuesto') {
    btnQuote.className = 'btn-primary';
    btnDelivery.className = 'btn-outline';
    validityField.style.display = 'block';
    referenceField.style.display = 'none';
    showPricesField.style.display = 'none';
    docKicker.textContent = 'PRESUPUESTO';
    docNumberHeading.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      Detalles del Presupuesto
    `;
    lblSigIssuer.textContent = 'POR GHOST PRINT (FIRMA Y SELLO)';
  } else {
    btnQuote.className = 'btn-outline';
    btnDelivery.className = 'btn-primary';
    validityField.style.display = 'none';
    referenceField.style.display = 'block';
    showPricesField.style.display = 'block';
    docKicker.textContent = 'NOTA DE ENTREGA';
    docNumberHeading.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
      Detalles de la Entrega
    `;
    lblSigIssuer.textContent = 'ENTREGADO POR (FIRMA Y C.I.)';
  }

  setInitialNumberForCurrentType();
  render();
}

/* ================= PRODUCT MANAGEMENT ================= */
function renderProductForm() {
  const productListEl = document.getElementById('productList');
  const currency = document.getElementById('currency').value || '$';
  const matOptsHtml = sel => Object.keys(S.inventario || {}).map(m => `<option value="${escapeHtml(m)}"${m === sel ? ' selected' : ''} style="color:#000">${escapeHtml(m)}</option>`).join('');
  const fieldStyle = 'padding:9px 10px;border-radius:10px;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.14);font-size:12px';
  let formHtml = '';

  products.forEach((p, idx) => {
    const qty = parseFloat(p.qty) || 0;
    const price = parseFloat(p.price) || 0;
    const lineTotal = (qty * price).toFixed(2);
    formHtml += `
      <div class="product-row">
        <div class="grid">
          <div>
            <label>Descripción</label>
            <textarea rows="1" class="desc-area" placeholder="Detalle del producto" oninput="CZ.updateProduct(${idx}, 'desc', this.value); CZ.autoGrow(this);">${escapeHtml(p.desc)}</textarea>
          </div>
          <div>
            <label>Cant.</label>
            <input type="number" value="${escapeHtml(p.qty)}" min="0.01" step="any" oninput="CZ.updateProduct(${idx}, 'qty', this.value)">
          </div>
          <div>
            <label>P. Unit (<span class="currency-lbl">${escapeHtml(currency)}</span>)</label>
            <input type="number" value="${escapeHtml(p.price)}" min="0" step="any" oninput="CZ.updateProduct(${idx}, 'price', this.value)">
          </div>
          <button type="button" class="rm-btn" onclick="CZ.removeProduct(${idx})" title="Eliminar">✕</button>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px;align-items:center">
          <select style="flex:1;${fieldStyle}" onchange="CZ.updateProduct(${idx}, 'mat', this.value)"><option value="" style="color:#000">Material gastado (opcional)</option>${matOptsHtml(p.mat)}</select>
          <input type="number" step="any" min="0" placeholder="Cant. material" value="${escapeHtml(p.matQty || '')}" oninput="CZ.updateProduct(${idx}, 'matQty', this.value)" style="width:115px;${fieldStyle}">
        </div>
        <div class="mini-total" id="mini-total-${idx}">Subtotal: <span>${escapeHtml(currency)} ${lineTotal}</span></div>
      </div>
    `;
  });
  productListEl.innerHTML = formHtml;
  productListEl.querySelectorAll('textarea.desc-area').forEach(function(ta) { autoGrow(ta); });
}

/* Hace crecer el textarea de Descripcion segun el texto, para que nunca quede oculto */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = (el.scrollHeight) + 'px';
}

function renderCatalogPicker() {
  const el = document.getElementById('czCatPick');
  if (!el) return;
  el.innerHTML = '<option value="">+ Agregar producto del catalogo</option>' +
    (S.productos || []).map(p => `<option value="${escapeHtml(p.id)}" style="color:#000">${escapeHtml(p.nombre)} - ${fmtUnitPrice(p.precio)} c/u</option>`).join('');
}
function addFromCatalog(id) {
  const el = document.getElementById('czCatPick');
  if (!id) return;
  const p = (S.productos || []).find(x => String(x.id) === String(id));
  if (!p) return;
  const item = { desc: p.nombre, qty: 1, price: p.precio, cat: true, codigo:p.codigo||'' };
  const last = products[products.length - 1];
  if (last && !(last.desc || '').trim() && !(parseFloat(last.price) > 0)) products[products.length - 1] = item;
  else products.push(item);
  renderProductForm();
  render();
  if (el) el.value = '';
}
function addProduct() {
  products.push({ desc: '', qty: 1, price: 0 });
  renderProductForm();
  render();
}

function removeProduct(idx) {
  if (products.length <= 1) {
    products[0] = { desc: '', qty: 1, price: 0 };
  } else {
    products.splice(idx, 1);
  }
  renderProductForm();
  render();
}

function updateProduct(idx, field, value) {
  if (!products[idx]) return;
  products[idx][field] = value;

  const currency = document.getElementById('currency').value || '$';
  const qty = parseFloat(products[idx].qty) || 0;
  const price = parseFloat(products[idx].price) || 0;
  const lineTotal = (qty * price).toFixed(2);
  const miniTotalEl = document.getElementById(`mini-total-${idx}`);
  if (miniTotalEl) {
    miniTotalEl.innerHTML = `Subtotal: <span>${escapeHtml(currency)} ${lineTotal}</span>`;
  }
  
  render();
}

/* ================= RENDER ENGINE ================= */
function render() {
  const orderField = document.getElementById('quoteReference');
  if (orderField.dataset.automatica === 'si') {
    orderField.value = 'OC-' + document.getElementById('quoteNumber').value;
  }
  const docLogoImg = document.getElementById('docLogoImg');
  if (docLogoImg) {
    docLogoImg.src = company.logo || DEFAULT_LOGO;
  }

  let metaHtml = '';
  if (company.address) {
    metaHtml += `<span><svg class="icon-purple-fill" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>${escapeHtml(company.address)}</span>`;
  }
  if (company.phone) {
    metaHtml += `<span><svg class="icon-purple-fill" viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67Z"/></svg>WhatsApp: ${escapeHtml(company.phone)}</span>`;
  }
  if (company.instagram) {
    metaHtml += `<span><svg class="icon-purple" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke-width="2"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke-width="2"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke-width="2.5" stroke-linecap="round"></line></svg>${escapeHtml(company.instagram)}</span>`;
  }
  const extraParts = [];
  if (company.email) extraParts.push(escapeHtml(company.email));
  if (company.taxId) extraParts.push(`RIF: ${escapeHtml(company.taxId)}`);
  if (extraParts.length > 0) {
    metaHtml += `<span><svg class="icon-purple" viewBox="0 0 24 24" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>${extraParts.join(' · ')}</span>`;
  }
  document.getElementById('docCompanyMeta').innerHTML = metaHtml;

  const footerPhoneEl = document.getElementById('docFooterPhone');
  if (footerPhoneEl) {
    footerPhoneEl.textContent = company.phone || '';
  }
  const footerIgEl = document.getElementById('docFooterIg');
  if (footerIgEl) {
    if (company.instagram) {
      footerIgEl.style.display = 'inline-flex';
      footerIgEl.innerHTML = `<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke-width="2"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke-width="2"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke-width="2.5" stroke-linecap="round"></line></svg> ${escapeHtml(company.instagram)}`;
    } else {
      footerIgEl.style.display = 'none';
    }
  }

  const rawNum = document.getElementById('quoteNumber').value.trim();
  const fallbackCount = docType === 'entrega' ? (S.facturaCounter || 1) : counters[docType];
  const formattedNum = rawNum ? (rawNum.startsWith('N.°') || rawNum.startsWith('N°') ? rawNum : 'N.° ' + formatNumber(rawNum)) : 'N.° ' + formatNumber(fallbackCount);
  document.getElementById('docNumber').textContent = formattedNum;

  const rawDate = document.getElementById('quoteDate').value;
  let formattedDateStr = rawDate || today();
  if (rawDate) {
    const parts = rawDate.split('-');
    if (parts.length === 3) formattedDateStr = `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  let dateMetaHtml = `<div>Fecha: <strong>${formattedDateStr}</strong></div>`;
  if (docType === 'presupuesto') {
    const validityDays = parseInt(document.getElementById('quoteValidity').value, 10) || 8;
    dateMetaHtml += `<div>Validez: <strong>${validityDays} días</strong></div>`;
  } else {
    const ref = document.getElementById('quoteReference').value.trim();
    if (ref) dateMetaHtml += `<div>Orden de compra: <strong>${escapeHtml(ref)}</strong></div>`;
  }
  document.getElementById('docDateMeta').innerHTML = dateMetaHtml;

  const clientName = document.getElementById('clientName').value.trim();
  const clientCompany = document.getElementById('clientCompany').value.trim();
  const clientId = document.getElementById('clientId').value.trim();
  const clientPhone = document.getElementById('clientPhone').value.trim();
  const clientEmail = document.getElementById('clientEmail').value.trim();

  document.getElementById('docClientName').textContent = clientName || 'Consumidor Final / Cliente';
  const clientSubs = [];
  if (clientCompany) clientSubs.push(clientCompany);
  if (clientId) clientSubs.push(`RIF/C.I: ${clientId}`);
  document.getElementById('docClientSub').textContent = clientSubs.length > 0 ? clientSubs.join(' · ') : '—';

  const contactMain = clientPhone || clientEmail || 'Sin teléfono especificado';
  document.getElementById('docContactMain').textContent = contactMain;
  const contactSubs = [];
  if (clientPhone && clientEmail) contactSubs.push(clientEmail);
  document.getElementById('docContactSub').textContent = contactSubs.length > 0 ? contactSubs.join(' · ') : '—';

  const docItemsEl = document.getElementById('docItems');
  const docItemsHeadEl = document.getElementById('docItemsHead');
  const currency = document.getElementById('currency').value || '$';
  const isDelivery = (docType === 'entrega');
  const showPricesInDelivery = document.getElementById('showPrices').checked;

  if (isDelivery && !showPricesInDelivery) {
    docItemsHeadEl.innerHTML = `
      <th style="width:70%;">DESCRIPCIÓN DEL PRODUCTO / SERVICIO</th>
      <th style="width:30%; text-align:center;">CANTIDAD ENTREGADA</th>
    `;
  } else {
    docItemsHeadEl.innerHTML = `
      <th>DESCRIPCIÓN DEL PRODUCTO / SERVICIO</th>
      <th>CANT.</th>
      <th>P. UNIT.</th>
      <th>TOTAL</th>
    `;
  }

  let tableRowsHtml = '';
  let subtotal = 0;

  products.forEach((p) => {
    const qty = parseFloat(p.qty) || 0;
    const price = parseFloat(p.price) || 0;
    const lineTotal = qty * price;
    subtotal += lineTotal;

    if (isDelivery && !showPricesInDelivery) {
      tableRowsHtml += `
        <tr>
          <td class="td-desc">${p.codigo ? escapeHtml(p.codigo) + " · " : ""}${escapeHtml(p.desc) || '—'}</td>
          <td class="td-mono" style="text-align:center;">${qty}</td>
        </tr>
      `;
    } else {
      tableRowsHtml += `
        <tr>
          <td class="td-desc">${p.codigo ? escapeHtml(p.codigo) + " · " : ""}${escapeHtml(p.desc) || '—'}</td>
          <td class="td-mono">${qty}</td>
          <td class="td-mono">${escapeHtml(currency)} ${fmtUnitPrice(price)}</td>
          <td class="td-mono" style="font-weight:700;">${escapeHtml(currency)} ${lineTotal.toFixed(2)}</td>
        </tr>
      `;
    }
  });

  if (products.length === 0) {
    tableRowsHtml = `<tr><td colspan="4" style="text-align:center; color:#999; padding:15px;">No hay productos agregados</td></tr>`;
  }
  docItemsEl.innerHTML = tableRowsHtml;

  const useDiscount = document.getElementById('useDiscount').checked;
  const discountPct = parseFloat(document.getElementById('discountPct').value) || 0;
  const discountAmt = useDiscount ? (subtotal * (discountPct / 100)) : 0;
  const subtotalAfterDiscount = Math.max(0, subtotal - discountAmt);

  const useTax = document.getElementById('useTax').checked;
  const taxPct = parseFloat(document.getElementById('taxPct').value) || 0;
  const taxAmt = useTax ? (subtotalAfterDiscount * (taxPct / 100)) : 0;
  const grandTotal = subtotalAfterDiscount + taxAmt;

  const docTotalsWrap = document.getElementById('docTotalsWrap');
  const docTotalsList = document.getElementById('docTotalsList');

  if (isDelivery && !showPricesInDelivery) {
    docTotalsWrap.style.display = 'none';
  } else {
    docTotalsWrap.style.display = 'block';
    let totalsHtml = `
      <div class="totals-line">
        <span>Subtotal</span>
        <span class="amt">${escapeHtml(currency)} ${subtotal.toFixed(2)}</span>
      </div>
    `;

    if (useDiscount && discountPct > 0) {
      totalsHtml += `
        <div class="totals-line discount">
          <span>Descuento (${discountPct}%)</span>
          <span class="amt">-${escapeHtml(currency)} ${discountAmt.toFixed(2)}</span>
        </div>
      `;
    }

    if (useTax && taxPct > 0) {
      totalsHtml += `
        <div class="totals-line">
          <span>IVA (${taxPct}%)</span>
          <span class="amt">+${escapeHtml(currency)} ${taxAmt.toFixed(2)}</span>
        </div>
      `;
    }

    docTotalsList.innerHTML = totalsHtml;
    document.getElementById('docGrandTotal').textContent = `${escapeHtml(currency)} ${grandTotal.toFixed(2)}`;
  }

  const notesVal = document.getElementById('notes').value.trim();
  const docNotesBox = document.getElementById('docNotesBox');
  if (notesVal) {
    docNotesBox.style.display = 'block';
    document.getElementById('docNotes').textContent = notesVal;
  } else {
    docNotesBox.style.display = 'none';
  }

  const showSigs = document.getElementById('showSignatures').checked;
  document.getElementById('docSignatures').style.display = showSigs ? 'grid' : 'none';

  const currencyLbls = document.querySelectorAll('.currency-lbl');
  currencyLbls.forEach(el => el.textContent = currency);
  products.forEach((p, idx) => {
    const miniTotalEl = document.getElementById(`mini-total-${idx}`);
    if (miniTotalEl) {
      const q = parseFloat(p.qty) || 0;
      const pr = parseFloat(p.price) || 0;
      miniTotalEl.innerHTML = `Subtotal: <span>${escapeHtml(currency)} ${(q * pr).toFixed(2)}</span>`;
    }
  });

  fitDocPreview();
}

/* Escala el documento (tamano carta fijo) para que siempre quepa en pantalla,
   evitando que se corte o se salga en moviles/tablets. */
function fitDocPreview() {
  const wrap = document.querySelector('#czRoot .preview-wrap');
  const doc = document.getElementById('docCapture');
  if (!wrap || !doc) return;
  const available = wrap.clientWidth - 32; // padding allowance
  const docWidthPx = doc.offsetWidth / (parseFloat(doc.style.zoom) || 1) || 816;
  const scale = Math.max(0.28, Math.min(1, available / docWidthPx));
  doc.style.zoom = scale;
}
window.addEventListener('resize', function() {
  if (document.getElementById('docCapture')) fitDocPreview();
});

/* ================= ACTIONS ================= */
function newQuote(isInit = false) {
  if (docBusy && !isInit) return;
  document.getElementById('gpDocTaller').checked = true;
  currentDocId = null;
  linkedVentaId = null;
  clientProfileName = '';

  if (isInit === true) {
    if (products.length === 0) {
      products = [{ desc: '', qty: 1, price: 0 }];
    }
  } else {
    document.getElementById('clientName').value = '';
    document.getElementById('clientCompany').value = '';
    document.getElementById('clientId').value = '';
    document.getElementById('clientPhone').value = '';
    document.getElementById('clientEmail').value = '';
    document.getElementById('quoteReference').value = '';
    products = [{ desc: '', qty: 1, price: 0 }];
    linkedVentaId = null;
    const btnVenta = document.getElementById('btnRegisterSale');
    if (btnVenta) btnVenta.style.display = '';
  }

  const today = window.today();
  document.getElementById('quoteDate').value = today;
  setInitialNumberForCurrentType();
  setOrderReference(null);
  updateDocumentControls();

  renderProductForm();
  render();

  if (isInit !== true) {
    showToast('Nuevo documento iniciado');
  }
}

function documentKey() {
  if (!currentDocId) currentDocId = 'doc_' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : db.collection('sistema').doc().id);
  return currentDocId;
}
function documentRecord() {
  documentKey();
  const number = document.getElementById('quoteNumber').value.trim() || formatNumber(docType === 'entrega' ? (S.facturaCounter || 1) : counters[docType]);
  const date = document.getElementById('quoteDate').value || today();
  const currency = document.getElementById('currency').value || '$';
  
  let subtotal = 0;
  products.forEach(p => { subtotal += ((parseFloat(p.qty)||0) * (parseFloat(p.price)||0)); });
  const useDiscount = document.getElementById('useDiscount').checked;
  const discountPct = parseFloat(document.getElementById('discountPct').value) || 0;
  const discountAmt = useDiscount ? (subtotal * (discountPct / 100)) : 0;
  const subAfterDisc = subtotal - discountAmt;
  const useTax = document.getElementById('useTax').checked;
  const taxPct = parseFloat(document.getElementById('taxPct').value) || 0;
  const grandTotal = subAfterDisc + (useTax ? (subAfterDisc * (taxPct / 100)) : 0);

  const docRecord = {
    id: currentDocId,
    type: docType,
    number: number,
    date: date,
    ventaId: linkedVentaId,
    requiereTaller: document.getElementById("gpDocTaller").checked,
    client: formClient(),
    reference: document.getElementById('quoteReference').value.trim(),
    referenceAuto: document.getElementById('quoteReference').dataset.automatica === 'si',
    validity: document.getElementById('quoteValidity').value,
    products: JSON.parse(JSON.stringify(products)),
    totals: {
      currency: currency,
      subtotal: subtotal,
      useDiscount: useDiscount,
      discountPct: discountPct,
      useTax: useTax,
      taxPct: taxPct,
      grandTotal: grandTotal,
      showPrices: document.getElementById('showPrices').checked
    },
    notes: document.getElementById('notes').value,
    showSignatures: document.getElementById('showSignatures').checked
  };

  return docRecord;
}

function persistDocument(doc) {
  if (!appStorage.set(doc.id, doc)) throw new Error('No se pudo guardar el documento en el historial de este navegador.');
  saveClientToDirectory(doc.client);
  if (doc.type === 'presupuesto') {
    counters.presupuesto = Math.max(counters.presupuesto || 1, (parseInt(doc.number, 10) || 0) + 1);
    appStorage.set('counters', counters);
  }
}
function previousDeliveryNumber(key) {
  const saved = appStorage.get(key);
  return saved && saved.type === 'entrega' ? saved.number : null;
}
async function saveCurrentDocumentToHistory() {
  asegurarNumeroLibre();
  const doc = documentRecord();
  if (doc.type === 'entrega' && !doc.ventaId) {
    doc.number = await reservarEntrega(doc.id, doc.number, previousDeliveryNumber(doc.id));
    if (doc.referenceAuto) doc.reference = 'OC-' + doc.number;
  }
  persistDocument(doc);
  if (!document.getElementById('quoteNumber') || currentDocId !== doc.id) return false;
  document.getElementById('quoteNumber').value = doc.number;
  updateDocumentControls();
  render();
  return true;
}

/* ================= DIRECTORIO DE CLIENTES (memoria automatica) =================
   Guarda cada cliente/empresa usado, para no tener que volver a escribirlo:
   al escribir un nombre ya guardado, el resto de los datos se autocompletan solos. */
var CLIENTS_KEY = 'gp_cz_clients_v1';
function loadClientDirectory() {
  try { return JSON.parse(EstudioDatos.storage.getItem(CLIENTS_KEY)) || []; }
  catch (e) { return []; }
}
function saveClientDirectory(list) {
  try { EstudioDatos.storage.setItem(CLIENTS_KEY, JSON.stringify(list)); } catch (e) {}
}
function saveClientToDirectory(client) {
  if (!client || !client.name || !client.name.trim()) return;
  var list = loadClientDirectory();
  var key = client.name.trim().toLowerCase();
  var taxId = (client.id || '').trim().toUpperCase();
  var idx = list.findIndex(function(c) {
    return (c.name || '').trim().toLowerCase() === key && (c.id || '').trim().toUpperCase() === taxId;
  });
  var rec = {
    name: client.name.trim(),
    company: (client.company || '').trim(),
    id: (client.id || '').trim(),
    phone: (client.phone || '').trim(),
    email: (client.email || '').trim()
  };
  if (idx > -1) list[idx] = rec; else list.push(rec);
  saveClientDirectory(list);
  renderClientDatalist();
}
function renderClientDatalist() {
  var dl = document.getElementById('clientNameList');
  if (!dl) return;
  var list = [...new Set(clientesDeVentas().map(c => c.name.trim().toUpperCase()))];
  dl.innerHTML = list.map(function(name) { return '<option value="' + escapeHtml(name) + '">'; }).join('');
}
function autoFillClient(name) {
  var key = String(name || '').trim().toUpperCase();
  if (key === clientProfileName) return;
  if (clientProfileName) {
    fillClient({ name: name });
    clientProfileName = '';
    render();
  }
  var found = buscarClienteGuardado(name);
  if (found) {
    fillClient(Object.assign({}, found, {name: name}));
    render();
    showToast('Datos de ' + found.name + ' completados automaticamente');
  }
}

async function runDocumentAction(action) {
  if (docBusy) return;
  docBusy = true;
  const editor = document.getElementById('czRoot');
  editor.inert = true;
  try {
    await action();
  } catch (err) {
    if (editor.isConnected) showToast(err.message || String(err));
    else toast(err.message || String(err), '#f87171');
  } finally {
    editor.inert = false;
    docBusy = false;
  }
}
function manualSave() {
  return runDocumentAction(async () => {
    if (await saveCurrentDocumentToHistory()) showToast('Documento guardado en el historial');
  });
}

function downloadImage() {
  return runDocumentAction(async () => {
    if (!(await saveCurrentDocumentToHistory())) return;
    await exportDocumentImage();
  });
}
async function exportDocumentImage() {
  showToast('Generando imagen...');
  const layout = document.getElementById('czLayout');
  const wasPreview = layout && layout.classList.contains('show-preview');
  if (layout) layout.classList.add('show-preview');
  const captureEl = document.getElementById('docCapture');
  const prevZoom = captureEl.style.zoom;
  captureEl.style.zoom = '';
  await new Promise(r => setTimeout(r, 60));

  try {
    const canvas = await html2canvas(captureEl, {
      scale: 2, 
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    });

    const numStr = document.getElementById('quoteNumber').value.trim() || formatNumber(docType === 'entrega' ? (S.facturaCounter || 1) : counters[docType]);
    const cleanNum = numStr.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `${docType.toUpperCase()}_${cleanNum}_GhostPrint.png`;

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();

    showToast(`Imagen descargada con éxito (N.° ${cleanNum})`);
  } catch(err) {
    console.error(err);
    alert('Hubo un problema al generar la imagen. Prueba con el botón "Imprimir / PDF".');
  } finally {
    captureEl.style.zoom = prevZoom;
    if (layout && !wasPreview) layout.classList.remove('show-preview');
    fitDocPreview();
  }
}

function downloadPDF() {
  return runDocumentAction(async () => {
    if (await saveCurrentDocumentToHistory()) window.print();
  });
}

/* ================= SETTINGS MODAL ================= */
function openSettings() {
  document.getElementById('companyName').value = company.name || '';
  document.getElementById('companyAddress').value = company.address || '';
  document.getElementById('companyPhone').value = company.phone || '';
  document.getElementById('companyInstagram').value = company.instagram || '';
  document.getElementById('companyEmail').value = company.email || '';
  document.getElementById('companyTaxId').value = company.taxId || '';

  document.getElementById('settingCounterQuote').value = counters.presupuesto || 1;
  document.getElementById('settingCounterDelivery').value = siguienteFactura();

  const logoPreview = document.getElementById('logoPreview');
  if (logoPreview) {
    logoPreview.src = company.logo || DEFAULT_LOGO;
  }

  document.getElementById('settingsModal').classList.add('open');
}

function closeSettings() {
  document.getElementById('settingsModal').classList.remove('open');
}

async function saveSettings() {
  company.name = document.getElementById('companyName').value.trim();
  company.address = document.getElementById('companyAddress').value.trim();
  company.phone = document.getElementById('companyPhone').value.trim();
  company.instagram = document.getElementById('companyInstagram').value.trim();
  company.email = document.getElementById('companyEmail').value.trim();
  company.taxId = document.getElementById('companyTaxId').value.trim();

  counters.presupuesto = parseInt(document.getElementById('settingCounterQuote').value, 10) || 1;
  /* El correlativo de Entrega ahora es el mismo contador compartido de Ventas/Recibos */
  const nuevoCorr = numeroPositivo(document.getElementById('settingCounterDelivery').value);
  if (!nuevoCorr) { showToast('Ingresa un correlativo entero mayor que cero'); return; }
  try {
    const siguiente = await avanzarSerieHasta(nuevoCorr);
    document.getElementById('settingCounterDelivery').value = siguiente;
  } catch (e) { showToast('No se pudo guardar el correlativo: ' + e.message); return; }

  appStorage.set('company', company);
  appStorage.set('counters', counters);


  if (!currentDocId && !linkedVentaId) setInitialNumberForCurrentType();
  closeSettings();
  render();
  showToast('Configuración guardada');
}

function handleLogoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    company.logo = e.target.result;
    document.getElementById('logoPreview').src = company.logo;
    appStorage.set('company', company);
    render();
    showToast('Logo actualizado');
  };
  reader.readAsDataURL(file);
}

/* ================= HISTORY MODAL ================= */
function openHistoryModal() {
  const listEl = document.getElementById('historyList');
  const docKeys = appStorage.list('doc_');

  if (docKeys.length === 0) {
    listEl.innerHTML = '<div style="text-align:center; color:var(--text-dim); padding:24px; font-size:13px;">No hay presupuestos guardados aún.</div>';
  } else {
    docKeys.sort((a, b) => b.localeCompare(a));
    let html = '';

    docKeys.forEach(key => {
      const doc = appStorage.get(key);
      if (!doc) return;
      const typeBadge = doc.type === 'presupuesto' ? 'PRESUPUESTO' : 'NOTA DE ENTREGA';
      const grand = doc.totals && doc.totals.grandTotal !== undefined ? `${doc.totals.currency || '$'} ${doc.totals.grandTotal.toFixed(2)}` : '';
      const clientStr = doc.client && doc.client.name ? doc.client.name : 'Cliente sin nombre';

      html += `
        <div class="history-row">
          <div>
            <div class="history-title">${doc.number} · ${escapeHtml(clientStr)}</div>
            <div class="history-sub">${typeBadge} · ${doc.date} ${grand ? '· ' + grand : ''}</div>
          </div>
          <div class="history-actions">
            <button class="btn-ghost" onclick="CZ.loadDocument('${key}')">Cargar</button>
            <button class="btn-outline" style="color:#ff5e8c;" onclick="CZ.promptDeleteDocument('${key}')">✕</button>
          </div>
        </div>
      `;
    });
    listEl.innerHTML = html;
  }

  document.getElementById('historyModal').classList.add('open');
}

function closeHistoryModal() {
  document.getElementById('historyModal').classList.remove('open');
}

function applyTotals(totals) {
  document.getElementById('currency').value = totals.currency || '$';
  document.getElementById('useDiscount').checked = !!totals.useDiscount;
  document.getElementById('discountPct').value = totals.discountPct || 0;
  document.getElementById('useTax').checked = !!totals.useTax;
  document.getElementById('taxPct').value = totals.taxPct || 0;
  document.getElementById('showPrices').checked = totals.showPrices !== false;
}
function historicalSale(doc) {
  const name = String(doc.client && doc.client.name || '').trim().toUpperCase();
  const matches = (S.ventas || []).filter(v => {
    const origin = v.origenDocumento;
    if (origin && origin.id === doc.id) return true;
    if (!name || String(v.cliente || '').trim().toUpperCase() !== name) return false;
    if (origin && origin.tipo === doc.type && String(origin.numero) === String(doc.number)) return true;
    return doc.type === 'entrega' && String(v.numeroFactura) === String(doc.number);
  });
  return matches.length === 1 ? matches[0] : null;
}
function loadDocument(key, fromSale) {
  const doc = appStorage.get(key);
  if (!doc) return;
  currentDocId = null;
  setDocType(doc.type || 'presupuesto');
  currentDocId = key;
  document.getElementById("gpDocTaller").checked = doc.requiereTaller !== false;
  const prior = !doc.ventaId && historicalSale(doc);
  linkedVentaId = doc.ventaId || (fromSale && fromSale.ventaId) || (prior && prior.id) || null;
  updateDocumentControls();
  document.getElementById('quoteNumber').value = doc.number || '';
  document.getElementById('quoteDate').value = doc.date || '';
  const client = Object.assign({}, doc.client);
  if (!doc.ventaId && linkedVentaId) {
    const saleClient = fromSale && fromSale.clienteDatos || (prior && datosVentaParaNota(prior)) || {};
    Object.keys(saleClient).forEach(field => { if (!client[field]) client[field] = saleClient[field]; });
  }
  fillClient(client);
  const legacyReference = doc.referenceAuto == null && !doc.reference;
  const originalSale = fromSale || prior || {};
  setOrderReference(legacyReference ? originalSale.ordenCompra : doc.referenceAuto ? null : doc.reference || '');
  document.getElementById('quoteValidity').value = doc.validity || 8;

  if (doc.products && Array.isArray(doc.products)) {
    products = JSON.parse(JSON.stringify(doc.products));
  }

  applyTotals(doc.totals || {});

  document.getElementById('notes').value = doc.notes || '';
  document.getElementById('showSignatures').checked = doc.showSignatures !== false;

  closeHistoryModal();
  renderProductForm();
  render();
  showToast(`Documento ${doc.number} cargado`);
}

let docToDeleteKey = null;
function promptDeleteDocument(key) {
  docToDeleteKey = key;
  document.getElementById('confirmModal').classList.add('open');
  document.getElementById('confirmOkBtn').onclick = function() {
    if (docToDeleteKey) {
      appStorage.delete(docToDeleteKey);
      docToDeleteKey = null;
      closeConfirm();
      openHistoryModal();
      showToast('Documento eliminado');
    }
  };
}

function closeConfirm() {
  document.getElementById('confirmModal').classList.remove('open');
}

/* Fuerza la fecha de hoy con un toque, por si el navegador dejo una fecha vieja guardada */
function setToday() {
  document.getElementById('quoteDate').value = today();
  render();
  showToast('Fecha actualizada a hoy');
}

/* ================= TABS MOVIL (Formulario / Vista Previa) ================= */
function showTab(which) {
  const layout = document.getElementById('czLayout');
  const btnForm = document.getElementById('tabBtnForm');
  const btnPreview = document.getElementById('tabBtnPreview');
  if (!layout) return;
  if (which === 'preview') {
    layout.classList.add('show-preview');
    if (btnForm) btnForm.classList.remove('on');
    if (btnPreview) btnPreview.classList.add('on');
    setTimeout(fitDocPreview, 30);
  } else {
    layout.classList.remove('show-preview');
    if (btnForm) btnForm.classList.add('on');
    if (btnPreview) btnPreview.classList.remove('on');
  }
}

/* ================= REGISTRAR NOTA DE ENTREGA / PRESUPUESTO COMO VENTA =================
   Enlaza este modulo (que guarda localmente) con el modulo de Ventas (el estudio local),
   para que al entregar la mercancia quede reflejado automaticamente en Historial,
   Deudas y Reportes sin tener que cargarlo dos veces. */
function registerAsSale() {
  return runDocumentAction(async () => {
    asegurarNumeroLibre();
    if (linkedVentaId) {
      showToast('Este documento ya tiene una venta registrada.');
      return;
    }
    if (!products.length || !products.some(p => (p.desc || '').trim())) {
      showToast('Agrega al menos un producto antes de registrar la venta');
      return;
    }
    const clientNameVal = (document.getElementById('clientName').value || '').trim();
    if (!clientNameVal) {
      showToast('Ingresa el nombre del cliente antes de registrar la venta');
      return;
    }
    const doc = documentRecord();
    const venta = {
      id: Date.now(),
      fecha: doc.date,
      requiereTaller: doc.requiereTaller,
      cliente: clientNameVal.toUpperCase(),
      clienteDatos: doc.client,
      whatsapp: doc.client.phone,
      ordenCompra: doc.referenceAuto ? null : doc.reference,
      documentTotals: doc.totals,
      documentNotes: doc.notes,
      documentShowSignatures: doc.showSignatures,
      vendedor: user.nombre || 'ADMIN',
      metodoPago: 'CONTADO',
      total: doc.totals.grandTotal,
      abono: 0,
      origenDocumento: { id: doc.id, tipo: doc.type, numero: doc.number },
      items: products.filter(p => (p.desc || '').trim()).map(p => {
        const q = parseFloat(p.qty) || 0, pr = parseFloat(p.price) || 0, mq = parseFloat(p.matQty) || 0;
        const conMat = !!(p.mat && mq > 0 && S.inventario && S.inventario[p.mat]);
        const porUnidad = conMat || p.cat;
        const it = { concepto: p.desc.toUpperCase(), m: p.desc.toUpperCase(), p: q * pr, c: conMat ? mq : q, t: porUnidad ? 'UNIDAD' : 'LIBRE', mat_key: conMat ? p.mat : '' };
        if (porUnidad) { it.u = q; it.pu = pr; }
        if(p.tintaPorUnidad)it.tinta={clave:p.tintaPorUnidad.clave,ml:Math.round(p.tintaPorUnidad.ml*q*1000)/1000};
        if(p.codigo) it.codigo=p.codigo;
        return it;
      }),
      historialAbonos: []
    };

    const registered = await commitVentaNumerada(venta, {
      docId: doc.id,
      numeroSolicitado: doc.type === 'entrega' ? doc.number : null,
      numeroHistorico: previousDeliveryNumber(doc.id)
    });
    doc.ventaId = registered.id;
    if (doc.type === 'entrega') {
      doc.number = registered.numeroFactura;
      doc.reference = registered.ordenCompra;
    }
    persistDocument(doc);
    if (document.getElementById('quoteNumber') && currentDocId === doc.id) {
      loadDocument(doc.id);
      showToast('Venta ' + registered.numeroFactura + ' registrada y enlazada');
    }
  });
}

  window.CZ = {
    init: initApp,
    applyPrefill: applyPrefill,
    setDocType: setDocType,
    addProduct: addProduct,
    addFromCatalog: addFromCatalog,
    refreshCatalog: renderCatalogPicker,
    removeProduct: removeProduct,
    updateProduct: updateProduct,
    render: render,
    newQuote: newQuote,
    manualSave: manualSave,
    downloadImage: downloadImage,
    downloadPDF: downloadPDF,
    openSettings: openSettings,
    closeSettings: closeSettings,
    saveSettings: saveSettings,
    handleLogoUpload: handleLogoUpload,
    openHistoryModal: openHistoryModal,
    closeHistoryModal: closeHistoryModal,
    loadDocument: loadDocument,
    promptDeleteDocument: promptDeleteDocument,
    closeConfirm: closeConfirm,
    showTab: showTab,
    registerAsSale: registerAsSale,
    setToday: setToday,
    autoGrow: autoGrow,
    autoFillClient: autoFillClient
  };
})();

// ===== FIN MODULO COTIZACIONES =====

