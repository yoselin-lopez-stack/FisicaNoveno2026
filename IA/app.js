// --- STARRY BACKGROUND GENERATOR ---
function createStars() {
    const container = document.getElementById('stars-container');
    if (!container) return;
    const numStars = 100;
    
    for (let i = 0; i < numStars; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        // Random sizes, positions, and animation delays
        const size = Math.random() * 3;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 4}s`;
        star.style.animationDuration = `${1.5 + Math.random() * 3}s`;
        
        container.appendChild(star);
    }
}

// --- SPACE AMBIENT MUSIC SYNTHESIZER (Web Audio API) ---
class GalacticSynth {
    constructor() {
        this.ctx = null;
        this.isPlaying = false;
        this.oscillators = [];
        this.gainNodes = [];
        this.filterNode = null;
        this.lfo = null;
    }

    start() {
        // Initialize Audio Context on user gesture
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContextClass();
        
        // 1. Create a Lowpass Filter for space sweeps
        this.filterNode = this.ctx.createBiquadFilter();
        this.filterNode.type = 'lowpass';
        this.filterNode.frequency.setValueAtTime(300, this.ctx.currentTime);
        this.filterNode.Q.setValueAtTime(5, this.ctx.currentTime);

        // 2. Create Master Gain Node for volume control
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.0, this.ctx.currentTime); // start silent
        
        // Connect Filter -> Master Gain -> Destination
        this.filterNode.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        // 3. Create 3 Oscillators for a rich, warm chord (space pad)
        // Chord: C3 (130.81 Hz), G3 (196.00 Hz), C4 (261.63 Hz), E4 (329.63 Hz)
        const chordFreqs = [130.81, 196.00, 261.63, 329.63];
        
        chordFreqs.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            
            // Mixing saw and triangle for rich pad sound
            osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            
            // Low volume per oscillator to prevent clipping
            oscGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            
            osc.connect(oscGain);
            oscGain.connect(this.filterNode);
            
            osc.start();
            this.oscillators.push(osc);
            this.gainNodes.push(oscGain);
        });

        // 4. Create LFO to sweep the filter cutoff (space breathing effect)
        this.lfo = this.ctx.createOscillator();
        this.lfo.frequency.setValueAtTime(0.1, this.ctx.currentTime); // very slow: 10 seconds per cycle
        
        this.lfoGain = this.ctx.createGain();
        this.lfoGain.gain.setValueAtTime(200, this.ctx.currentTime); // modulation depth (range)

        this.lfo.connect(this.lfoGain);
        this.lfoGain.connect(this.filterNode.frequency); // modulate filter frequency
        
        this.lfo.start();

        // Smooth fade-in
        this.masterGain.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + 3.0);
        this.isPlaying = true;
    }

    stop() {
        if (!this.ctx) return;
        
        // Smooth fade-out
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 1.0);
        
        setTimeout(() => {
            this.oscillators.forEach(osc => { try { osc.stop(); } catch(e){} });
            if (this.lfo) { try { this.lfo.stop(); } catch(e){} }
            this.ctx.close();
            
            this.oscillators = [];
            this.gainNodes = [];
            this.ctx = null;
            this.isPlaying = false;
        }, 1000);
    }
}

const synth = new GalacticSynth();

function initAudioToggle() {
    const musicBtn = document.getElementById('music-toggle');
    if (!musicBtn) return;
    
    musicBtn.addEventListener('click', () => {
        if (!synth.isPlaying) {
            synth.start();
            musicBtn.classList.add('playing');
            musicBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i> <span class="audio-status">Sonido ON</span>`;
        } else {
            synth.stop();
            musicBtn.classList.remove('playing');
            musicBtn.innerHTML = `<i class="fa-solid fa-volume-xmark"></i> <span class="audio-status">Sonido OFF</span>`;
        }
    });
}

// --- TAB SYSTEM NAVIGATION ---
function initTabs() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const panels = document.querySelectorAll('.tab-panel');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-tab');
            
            // Remove active states
            navButtons.forEach(b => b.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            
            // Add active states
            btn.classList.add('active');
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });
}

// --- MISSIONS INNER NAVIGATOR ---
function initMissionsNav() {
    const missionButtons = document.querySelectorAll('.mission-tab-btn');
    const missionPanels = document.querySelectorAll('.mission-panel');
    
    missionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-mission');
            
            missionButtons.forEach(b => b.classList.remove('active'));
            missionPanels.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });
}

// --- SIMULATOR 1: PLANCK-EINSTEIN ENERGY CALCULATOR ---
function initPlanckSim() {
    const slider = document.getElementById('planck-wavelength');
    const valWavelength = document.getElementById('val-wavelength');
    const resFrequency = document.getElementById('res-frequency');
    const resEnergy = document.getElementById('res-energy');
    const resEnergyEv = document.getElementById('res-energy-ev');
    const colorPreview = document.getElementById('photon-color-preview');
    
    if (!slider) return;

    function updatePlanck() {
        const lambdaNm = parseFloat(slider.value);
        valWavelength.textContent = lambdaNm;
        
        const lambdaM = lambdaNm * 1e-9;
        const c = 3.0e8; // speed of light
        const h = 6.626e-34; // Planck's constant
        
        // Frequency f = c / lambda
        const f = c / lambdaM;
        // Energy E = h * f
        const E = h * f;
        // Energy in eV
        const Eev = E / 1.602e-19;
        
        resFrequency.innerHTML = `${(f / 1e12).toFixed(2)} &times; 10<sup>12</sup> Hz`;
        resEnergy.innerHTML = `${(E * 1e19).toFixed(3)} &times; 10<sup>-19</sup> J`;
        resEnergyEv.textContent = `${Eev.toFixed(2)} eV`;
        
        // Calculate RGB color based on Visible Wavelength (380 - 780 nm)
        const rgb = nmToRGB(lambdaNm);
        colorPreview.style.backgroundColor = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
        colorPreview.style.color = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`; // for box shadow
    }

    slider.addEventListener('input', updatePlanck);
    updatePlanck();
}

// Helper to convert wavelength to RGB color approximate
function nmToRGB(wavelength) {
    let r, g, b, factor;
    const w = wavelength;
    
    if (w >= 380 && w < 440) {
        r = -(w - 440) / (440 - 380);
        g = 0.0;
        b = 1.0;
    } else if (w >= 440 && w < 490) {
        r = 0.0;
        g = (w - 440) / (490 - 440);
        b = 1.0;
    } else if (w >= 490 && w < 510) {
        r = 0.0;
        g = 1.0;
        b = -(w - 510) / (510 - 490);
    } else if (w >= 510 && w < 580) {
        r = (w - 510) / (580 - 510);
        g = 1.0;
        b = 0.0;
    } else if (w >= 580 && w < 645) {
        r = 1.0;
        g = -(w - 645) / (645 - 580);
        b = 0.0;
    } else if (w >= 645 && w <= 750) {
        r = 1.0;
        g = 0.0;
        b = 0.0;
    } else {
        r = 0.0;
        g = 0.0;
        b = 0.0;
    }

    // Let the intensity fall off near the vision limits
    if (w >= 380 && w < 420) {
        factor = 0.3 + 0.7 * (w - 380) / (420 - 380);
    } else if (w >= 420 && w < 701) {
        factor = 1.0;
    } else if (w >= 701 && w <= 750) {
        factor = 0.3 + 0.7 * (750 - w) / (750 - 701);
    } else {
        factor = 0.0;
    }

    return {
        r: Math.round(r * factor * 255),
        g: Math.round(g * factor * 255),
        b: Math.round(b * factor * 255)
    };
}

// --- SIMULATOR 2: LEY DE OHM Y PROTECCIÓN LED ---
function initOhmSim() {
    const voltageSlider = document.getElementById('ohm-voltage');
    const valVoltage = document.getElementById('val-voltage');
    const ledColorSelect = document.getElementById('ohm-led-color');
    const resistorInput = document.getElementById('ohm-resistor');
    
    const ledIndicator = document.getElementById('led-indicator');
    const statusText = document.getElementById('circuit-status-text');
    const resCurrent = document.getElementById('res-current');
    const resLedStatus = document.getElementById('res-led-status');
    
    if (!voltageSlider) return;

    function updateOhm() {
        const V = parseFloat(voltageSlider.value);
        valVoltage.textContent = V;
        
        const Vd = parseFloat(ledColorSelect.value);
        const R = parseFloat(resistorInput.value) || 10;
        
        // Reset classes
        ledIndicator.className = '';
        
        if (V <= Vd) {
            // Voltage is too low to turn on the LED
            resCurrent.textContent = "0.0 mA";
            ledIndicator.classList.add('led-off');
            statusText.textContent = "Voltaje Insuficiente";
            statusText.style.color = "var(--text-secondary)";
            resLedStatus.textContent = "Apagado (V < V_drop)";
            resLedStatus.className = 'status-warning';
            return;
        }

        // Current I = (V - Vd) / R
        const I_amp = (V - Vd) / R;
        const I_ma = I_amp * 1000;
        
        resCurrent.textContent = `${I_ma.toFixed(1)} mA`;
        
        // Select glow color depending on dropdown selection
        let ledColorName = 'blue';
        if (Vd === 1.8) ledColorName = 'red';
        else if (Vd === 2.0) ledColorName = 'yellow';
        else if (Vd === 2.2) ledColorName = 'green';
        
        if (I_ma > 35) {
            // LED explodes!
            ledIndicator.classList.add('led-blown');
            statusText.textContent = "¡LED FUNDIDO!";
            statusText.style.color = "var(--polarity-positive)";
            resLedStatus.textContent = "¡SOBRECORRIENTE! (R es muy baja)";
            resLedStatus.className = 'status-danger';
        } else if (I_ma > 20) {
            // Overloaded
            ledIndicator.style.backgroundColor = getLedColor(ledColorName);
            ledIndicator.style.boxShadow = `0 0 25px 8px ${getLedColor(ledColorName)}`;
            statusText.textContent = "LED Sobrecargado";
            statusText.style.color = "#ffaa00";
            resLedStatus.textContent = "Peligro: I > 20mA (Reduce vida útil)";
            resLedStatus.className = 'status-warning';
        } else {
            // Safe operation: glow brightness proportional to current
            const brightness = I_ma / 20.0;
            ledIndicator.style.backgroundColor = getLedColor(ledColorName);
            ledIndicator.style.boxShadow = `0 0 ${15 * brightness}px ${5 * brightness}px ${getLedColor(ledColorName)}`;
            statusText.textContent = "LED Encendido";
            statusText.style.color = "var(--accent-neon-green)";
            resLedStatus.textContent = "Seguro (I <= 20mA)";
            resLedStatus.className = 'status-safe';
        }
    }

    function getLedColor(name) {
        if (name === 'red') return 'rgba(255, 51, 68, 1)';
        if (name === 'yellow') return 'rgba(255, 204, 0, 1)';
        if (name === 'green') return 'rgba(57, 255, 20, 1)';
        return 'rgba(0, 102, 255, 1)';
    }

    voltageSlider.addEventListener('input', updateOhm);
    ledColorSelect.addEventListener('change', updateOhm);
    resistorInput.addEventListener('input', updateOhm);
    
    updateOhm();
}

// --- SIMULATOR 3: RESISTENCIA EQUIVALENTE ---
function initReqSim() {
    const r1Input = document.getElementById('req-r1');
    const r2Input = document.getElementById('req-r2');
    const radioTypes = document.querySelectorAll('input[name="req-type"]');
    const formulaDisplay = document.getElementById('res-req-formula');
    const valueDisplay = document.getElementById('res-req-value');

    if (!r1Input) return;

    function updateReq() {
        const R1 = parseFloat(r1Input.value) || 0;
        const R2 = parseFloat(r2Input.value) || 0;
        let type = 'series';
        
        radioTypes.forEach(r => {
            if (r.checked) type = r.value;
        });

        if (type === 'series') {
            formulaDisplay.textContent = "R_eq = R_1 + R_2";
            const Req = R1 + R2;
            valueDisplay.innerHTML = `${Req.toFixed(1)} &Omega;`;
        } else {
            formulaDisplay.textContent = "R_eq = (R_1 * R_2) / (R_1 + R_2)";
            if (R1 + R2 === 0) {
                valueDisplay.innerHTML = `0.0 &Omega;`;
            } else {
                const Req = (R1 * R2) / (R1 + R2);
                valueDisplay.innerHTML = `${Req.toFixed(1)} &Omega;`;
            }
        }
    }

    r1Input.addEventListener('input', updateReq);
    r2Input.addEventListener('input', updateReq);
    radioTypes.forEach(r => r.addEventListener('change', updateReq));

    updateReq();
}

// --- SIMULATOR 4: PANEL SOLAR LUNAR ---
function initSolarSim() {
    const angleSlider = document.getElementById('solar-angle');
    const valAngle = document.getElementById('val-angle');
    const areaSlider = document.getElementById('solar-area');
    const valArea = document.getElementById('val-area');
    
    const panelElement = document.getElementById('panel-element');
    const powerDisplay = document.getElementById('res-solar-power');
    const efficiencyDisplay = document.getElementById('res-solar-eff');

    if (!angleSlider) return;

    function updateSolar() {
        const angleDeg = parseFloat(angleSlider.value);
        const area = parseFloat(areaSlider.value);
        
        valAngle.textContent = angleDeg;
        valArea.textContent = area.toFixed(1);
        
        // Visual Rotation of the panel (from 0 to -90 deg)
        panelElement.style.transform = `rotate(${-angleDeg}deg)`;
        
        // Solar constant on Moon surface is approx 1361 W/m2 (high radiation)
        const I_solar = 1361;
        const cellEfficiency = 0.22; // 22% high performance monocrystalline
        
        // Power calculation: P = Eff * Area * I_solar * cos(theta_incidence)
        // theta_incidence is angle of incidence relative to normal vector.
        // If angleSlider is 90 deg (sun aligned perpendicularly), theta is 0.
        // If angleSlider is 0 deg (sun horizontal), theta is 90.
        const theta_rad = (90 - angleDeg) * Math.PI / 180;
        const power = cellEfficiency * area * I_solar * Math.cos(theta_rad);
        
        efficiencyDisplay.textContent = `${(cellEfficiency * 100).toFixed(0)}%`;
        powerDisplay.textContent = `${power.toFixed(1)} W`;
    }

    angleSlider.addEventListener('input', updateSolar);
    areaSlider.addEventListener('input', updateSolar);
    
    updateSolar();
}

// --- TAB 5: ASTRO-CRAFT GALLERY SYSTEM ---
function initGallery() {
    // Array of files from the imagenes directory
    const imageFiles = [
        { path: 'imagenes/3.jfif', desc: 'Vuelo de Ideas: Cadetes de Hillside articulando sus primeros diseños estéticos.' },
        { path: 'imagenes/4.jpeg', desc: 'Sesión Teórica: Estudiantes colaborando en equipo y trazando fórmulas en su Bitácora.' },
        { path: 'imagenes/10.jpeg', desc: 'Astro-Craft: Prototipo inicial de cápsula de exploración e instrumentación térmica.' },
        { path: 'imagenes/14.jpeg', desc: 'Mural Espacial: Línea de tiempo con las naves espaciales más icónicas de la historia.' },
        { path: 'imagenes/11.jpeg', desc: 'Evidencias del Aula: Trabajo conjunto de ensamble y diseño de maquetas.' },
        { path: 'imagenes/13.jpeg', desc: 'Foco en el Laboratorio: Análisis de materiales conductores para la Constelación Brillante.' },
        { path: 'imagenes/17.jpeg', desc: 'Ingeniería en Papel: Aplicación práctica de Paper Electronics con cinta de cobre.' },
        { path: 'imagenes/18.jpeg', desc: 'Revisión Técnica: Calibración y pruebas de conectividad de los componentes.' },
        { path: 'imagenes/20.jpeg', desc: 'Simulación Solar: Alineando sensores ópticos en maquetas de domos habitacionales.' },
        { path: 'imagenes/25.jpeg', desc: 'Presentación Final: Una muestra de la riqueza visual en las entregas de Astro-Craft.' }
    ];

    const activeImg = document.getElementById('gallery-active-img');
    const activeCaption = document.getElementById('gallery-active-caption');
    const thumbsContainer = document.getElementById('gallery-thumbs');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    if (!activeImg || !thumbsContainer) return;
    
    let currentIndex = 0;

    // Generate thumbnails dynamically
    imageFiles.forEach((file, index) => {
        const img = document.createElement('img');
        img.src = file.path;
        img.alt = `Thumb ${index}`;
        img.className = 'thumb';
        if (index === 0) img.classList.add('active');
        
        img.addEventListener('click', () => {
            setGalleryImage(index);
        });
        
        thumbsContainer.appendChild(img);
    });

    function setGalleryImage(index) {
        currentIndex = index;
        
        // Smooth fade effect
        activeImg.style.opacity = 0.1;
        
        setTimeout(() => {
            activeImg.src = imageFiles[currentIndex].path;
            activeCaption.textContent = imageFiles[currentIndex].desc;
            activeImg.style.opacity = 1;
            
            // Highlight thumbnail
            const thumbs = thumbsContainer.querySelectorAll('.thumb');
            thumbs.forEach((t, i) => {
                if (i === currentIndex) t.classList.add('active');
                else t.classList.remove('active');
            });
        }, 150);
    }

    prevBtn.addEventListener('click', () => {
        let prevIdx = currentIndex - 1;
        if (prevIdx < 0) prevIdx = imageFiles.length - 1;
        setGalleryImage(prevIdx);
    });

    nextBtn.addEventListener('click', () => {
        let nextIdx = (currentIndex + 1) % imageFiles.length;
        setGalleryImage(nextIdx);
    });

    // Load initial image details
    setGalleryImage(0);
}

// --- TAB 6: INTERACTIVE RUBRIC CALCULATOR ---
function initRubric() {
    const selects = document.querySelectorAll('.rubric-select');
    const finalGradeText = document.getElementById('final-grade-value');
    const verdictTitle = document.getElementById('grade-verdict-title');
    const verdictDesc = document.getElementById('grade-verdict-desc');

    if (selects.length === 0) return;

    function calculateGrade() {
        let sum = 0;
        selects.forEach(select => {
            sum += parseFloat(select.value);
        });
        
        const avg = sum / selects.length;
        finalGradeText.textContent = avg.toFixed(1);
        
        // Verdict based on avg score
        if (avg >= 4.6) {
            verdictTitle.textContent = "¡Rango Superior! ✦";
            verdictTitle.style.color = "var(--accent-neon-green)";
            verdictDesc.textContent = "Tu nave ha alcanzado órbita perfecta. Tus cálculos son impecables, tu circuito es extremadamente conductivo y tu diseño visual es una obra de arte digna del museo de la NASA.";
        } else if (avg >= 3.3) {
            verdictTitle.textContent = "Rango Básico / Alto ✦";
            verdictTitle.style.color = "var(--accent-neon-blue)";
            verdictDesc.textContent = "Navegación estable. Los circuitos funcionan de manera consistente y tus cálculos teóricos coinciden con los prácticos. ¡Sigue puliendo el acabado artístico y los detalles del informe para subir a Superior!";
        } else {
            verdictTitle.textContent = "Alerta: Rango Bajo ⚠";
            verdictTitle.style.color = "var(--polarity-positive)";
            verdictDesc.textContent = "¡Cuidado, fuga de energía! Tu circuito presenta cortocircuitos frecuentes o te hacen falta los cálculos teóricos de Ohm. Agenda un soporte de vuelo con la docente para estabilizar tu misión.";
        }
    }

    selects.forEach(select => select.addEventListener('change', calculateGrade));
    calculateGrade();
}

// --- INITIALIZE ALL SYSTEMS ON LOAD ---
document.addEventListener('DOMContentLoaded', () => {
    createStars();
    initAudioToggle();
    initTabs();
    initMissionsNav();
    initPlanckSim();
    initOhmSim();
    initReqSim();
    initSolarSim();
    initGallery();
    initRubric();
});
