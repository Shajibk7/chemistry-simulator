import './index.css';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useMemo, FC, useCallback } from 'react';
import ReactDOM from 'react-dom/client';

// --- Data ---
const ACIDS: Record<string, { name: string; ions: string[]; requiredTemperature: number; protons: number; formula: JSX.Element; molarMass: number; }> = {
  // Original
  'HCl': { name: 'Hydrochloric Acid', ions: ['H⁺', 'Cl⁻'], requiredTemperature: 20, protons: 1, formula: <>H-Cl</>, molarMass: 36.5 },
  'HNO₃': { name: 'Nitric Acid', ions: ['H⁺', 'NO₃⁻'], requiredTemperature: 25, protons: 1, formula: <>HO-NO₂</>, molarMass: 63.0 },
  'H₂SO₄': { name: 'Sulfuric Acid', ions: ['H⁺', 'H⁺', 'SO₄²⁻'], requiredTemperature: 30, protons: 2, formula: <>HO-(SO₂)-OH</>, molarMass: 98.1 },
  // New Strong Acids
  'HBr': { name: 'Hydrobromic Acid', ions: ['H⁺', 'Br⁻'], requiredTemperature: 22, protons: 1, formula: <>H-Br</>, molarMass: 80.91 },
  'HI': { name: 'Hydroiodic Acid', ions: ['H⁺', 'I⁻'], requiredTemperature: 23, protons: 1, formula: <>H-I</>, molarMass: 127.9 },
  'HClO₄': { name: 'Perchloric Acid', ions: ['H⁺', 'ClO₄⁻'], requiredTemperature: 35, protons: 1, formula: <>HO-ClO₃</>, molarMass: 100.46 },
  // New Weak Acids
  'H₃PO₄': { name: 'Phosphoric Acid', ions: ['H⁺', 'H⁺', 'H⁺', 'PO₄³⁻'], requiredTemperature: 40, protons: 3, formula: <>O=P(OH)₃</>, molarMass: 98.0 },
  'CH₃COOH': { name: 'Acetic Acid', ions: ['H⁺', 'CH₃COO⁻'], requiredTemperature: 18, protons: 1, formula: <>CH₃-COOH</>, molarMass: 60.05 },
  'H₂CO₃': { name: 'Carbonic Acid', ions: ['H⁺', 'H⁺', 'CO₃²⁻'], requiredTemperature: 15, protons: 2, formula: <>HO-CO-OH</>, molarMass: 62.03 },
  'HF': { name: 'Hydrofluoric Acid', ions: ['H⁺', 'F⁻'], requiredTemperature: 19, protons: 1, formula: <>H-F</>, molarMass: 20.01 },
  'HCN': { name: 'Hydrocyanic Acid', ions: ['H⁺', 'CN⁻'], requiredTemperature: 26, protons: 1, formula: <>H-CN</>, molarMass: 27.03 },
  'H₂S': { name: 'Hydrosulfuric Acid', ions: ['H⁺', 'H⁺', 'S²⁻'], requiredTemperature: 12, protons: 2, formula: <>H-S-H</>, molarMass: 34.1 },
  'HClO₃': { name: 'Chloric Acid', ions: ['H⁺', 'ClO₃⁻'], requiredTemperature: 32, protons: 1, formula: <>HO-ClO₂</>, molarMass: 84.46 },
  'H₂SO₃': { name: 'Sulfurous Acid', ions: ['H⁺', 'H⁺', 'SO₃²⁻'], requiredTemperature: 28, protons: 2, formula: <>HO-SO-OH</>, molarMass: 82.07 },
  'HNO₂': { name: 'Nitrous Acid', ions: ['H⁺', 'NO₂⁻'], requiredTemperature: 10, protons: 1, formula: <>HO-NO</>, molarMass: 47.01 },
  'H₃BO₃': { name: 'Boric Acid', ions: ['H⁺', 'H₂BO₃⁻'], requiredTemperature: 50, protons: 1, formula: <>B(OH)₃</>, molarMass: 61.83 },
  'HBrO₃': { name: 'Bromic Acid', ions: ['H⁺', 'BrO₃⁻'], requiredTemperature: 33, protons: 1, formula: <>HO-BrO₂</>, molarMass: 128.91 },
  'HIO₃': { name: 'Iodic Acid', ions: ['H⁺', 'IO₃⁻'], requiredTemperature: 34, protons: 1, formula: <>HO-IO₂</>, molarMass: 175.91 },
  'HCOOH': { name: 'Formic Acid', ions: ['H⁺', 'HCOO⁻'], requiredTemperature: 16, protons: 1, formula: <>H-COOH</>, molarMass: 46.03 },
};

const BASES: Record<string, { name: string; ions: string[]; hydroxides: number; formula: JSX.Element; molarMass: number; }> = {
  // Original
  'NaOH': { name: 'Sodium Hydroxide', ions: ['Na⁺', 'OH⁻'], hydroxides: 1, formula: <>Na-OH</>, molarMass: 40.0 },
  'KOH': { name: 'Potassium Hydroxide', ions: ['K⁺', 'OH⁻'], hydroxides: 1, formula: <>K-OH</>, molarMass: 56.1 },
  'Ca(OH)₂': { name: 'Calcium Hydroxide', ions: ['Ca²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Ca-OH</>, molarMass: 74.1 },
  // New Strong Bases
  'LiOH': { name: 'Lithium Hydroxide', ions: ['Li⁺', 'OH⁻'], hydroxides: 1, formula: <>Li-OH</>, molarMass: 23.95 },
  'RbOH': { name: 'Rubidium Hydroxide', ions: ['Rb⁺', 'OH⁻'], hydroxides: 1, formula: <>Rb-OH</>, molarMass: 102.48 },
  'CsOH': { name: 'Caesium Hydroxide', ions: ['Cs⁺', 'OH⁻'], hydroxides: 1, formula: <>Cs-OH</>, molarMass: 149.91 },
  'Sr(OH)₂': { name: 'Strontium Hydroxide', ions: ['Sr²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Sr-OH</>, molarMass: 121.63 },
  'Ba(OH)₂': { name: 'Barium Hydroxide', ions: ['Ba²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Ba-OH</>, molarMass: 171.34 },
  // New Weak Bases
  'NH₄OH': { name: 'Ammonium Hydroxide', ions: ['NH₄⁺', 'OH⁻'], hydroxides: 1, formula: <>[NH₄]⁺[OH]⁻</>, molarMass: 35.04 },
  'Mg(OH)₂': { name: 'Magnesium Hydroxide', ions: ['Mg²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Mg-OH</>, molarMass: 58.32 },
  'Al(OH)₃': { name: 'Aluminum Hydroxide', ions: ['Al³⁺', 'OH⁻', 'OH⁻', 'OH⁻'], hydroxides: 3, formula: <>Al(OH)₃</>, molarMass: 78.0 },
  'Fe(OH)₂': { name: 'Iron(II) Hydroxide', ions: ['Fe²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Fe-OH</>, molarMass: 89.86 },
  'Fe(OH)₃': { name: 'Iron(III) Hydroxide', ions: ['Fe³⁺', 'OH⁻', 'OH⁻', 'OH⁻'], hydroxides: 3, formula: <>Fe(OH)₃</>, molarMass: 106.87 },
  'Cu(OH)₂': { name: 'Copper(II) Hydroxide', ions: ['Cu²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Cu-OH</>, molarMass: 97.56 },
  'Zn(OH)₂': { name: 'Zinc Hydroxide', ions: ['Zn²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Zn-OH</>, molarMass: 99.42 },
  'Be(OH)₂': { name: 'Beryllium Hydroxide', ions: ['Be²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Be-OH</>, molarMass: 43.03 },
  'Ni(OH)₂': { name: 'Nickel(II) Hydroxide', ions: ['Ni²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Ni-OH</>, molarMass: 92.71 },
  'Co(OH)₂': { name: 'Cobalt(II) Hydroxide', ions: ['Co²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Co-OH</>, molarMass: 92.95 },
  'Cd(OH)₂': { name: 'Cadmium Hydroxide', ions: ['Cd²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Cd-OH</>, molarMass: 146.43 },
  'Mn(OH)₂': { name: 'Manganese(II) Hydroxide', ions: ['Mn²⁺', 'OH⁻', 'OH⁻'], hydroxides: 2, formula: <>HO-Mn-OH</>, molarMass: 88.95 },
};

const BUFFERS: Record<string, { name: string; ph: number; components: [string, string], ions: string[]; formula: JSX.Element; molarMass: number; }> = {
  'acetate': {
    name: 'Acetate Buffer', ph: 4.76, components: ['CH₃COOH', 'CH₃COO⁻'],
    ions: ['CH₃COOH', 'CH₃COO⁻', 'Na⁺'], formula: <>CH₃COOH / CH₃COO⁻</>,
    molarMass: 70.04, // Avg of Acetic Acid (60.05) and Sodium Acetate (82.03)
  },
  'ammonia': {
    name: 'Ammonia Buffer', ph: 9.25, components: ['NH₄OH', 'NH₄⁺'],
    ions: ['NH₄OH', 'NH₄⁺', 'Cl⁻'], formula: <>NH₃ / NH₄⁺</>,
    molarMass: 44.29, // Avg of Ammonium Hydroxide (35.04) and Ammonium Chloride (53.49)
  },
  'carbonate': {
    name: 'Carbonate Buffer', ph: 10.3, components: ['H₂CO₃', 'HCO₃⁻'],
    ions: ['H₂CO₃', 'HCO₃⁻', 'Na⁺'], formula: <>HCO₃⁻ / CO₃²⁻</>,
    molarMass: 84.01, // Sodium Bicarbonate
  },
  'phosphate': {
      name: 'Phosphate Buffer', ph: 7.2, components: ['H₃PO₄', 'H₂PO₄⁻'],
      ions: ['H₃PO₄', 'H₂PO₄⁻', 'Na⁺'], formula: <>H₂PO₄⁻ / HPO₄²⁻</>,
      molarMass: 130.98, // Avg of NaH2PO4 and Na2HPO4
  }
};

const COMPOUND_DATA = { acid: ACIDS, base: BASES, buffer: BUFFERS };

const MOLECULE_COLORS: Record<string, string> = {
  // --- Ions ---
  // Cations
  'H⁺': '#ff6b6b',
  'Na⁺': '#90ee90', 'K⁺': '#dda0dd', 'Ca²⁺': '#ff7f50', 'Li⁺': '#f08080', 'Rb⁺': '#d8bfd8', 'Cs⁺': '#e6e6fa',
  'Sr²⁺': '#ffb6c1', 'Ba²⁺': '#fffacd', 'NH₄⁺': '#afeeee', 'Mg²⁺': '#b0e0e6', 'Al³⁺': '#d3d3d3', 'Fe²⁺': '#deb887',
  'Fe³⁺': '#cd853f', 'Cu²⁺': '#4682b4', 'Zn²⁺': '#778899', 'Be²⁺': '#f5f5dc', 'Ni²⁺': '#3cb371', 'Co²⁺': '#6a5acd',
  'Cd²⁺': '#ffd700', 'Mn²⁺': '#ffc0cb',
  // Anions
  'OH⁻': '#4d94ff', 'Cl⁻': '#f0e68c', 'NO₃⁻': '#add8e6', 'SO₄²⁻': '#ffcc00', 'Br⁻': '#e9967a', 'I⁻': '#9370db',
  'ClO₄⁻': '#00ffff', 'PO₄³⁻': '#7fffd4', 'CH₃COO⁻': '#ffdab9', 'CO₃²⁻': '#f0fff0', 'F⁻': '#c71585', 'CN⁻': '#4b0082',
  'S²⁻': '#8b4513', 'ClO₃⁻': '#00ced1', 'SO₃²⁻': '#ffa07a', 'NO₂⁻': '#87cefa', 'H₂BO₃⁻': '#fafad2', 'BrO₃⁻': '#ff8c00',
  'IO₃⁻': '#9932cc', 'HCOO⁻': '#ffdead', 'HCO₃⁻': '#b2dfdb', 'H₂PO₄⁻': '#a7c7e7',

  // --- Products ---
  'H₂O': '#a1c4fd',

  // --- Compounds (Acids) ---
  'HCl': '#f5b7b1', 'HNO₃': '#aed6f1', 'H₂SO₄': '#f9e79f', 'HBr': '#f8c471', 'HI': '#d2b4de', 'HClO₄': '#76d7c4',
  'H₃PO₄': '#82e0aa', 'CH₃COOH': '#f7dc6f', 'H₂CO₃': '#c39bd3', 'HF': '#f1948a', 'HCN': '#7fb3d5', 'H₂S': '#e59866',
  'HClO₃': '#73c6b6', 'H₂SO₃': '#f0b27a', 'HNO₂': '#85c1e9', 'H₃BO₃': '#fef9e7', 'HBrO₃': '#f5b041', 'HIO₃': '#af7ac5',
  'HCOOH': '#f8c471',
  
  // --- Compounds (Bases) ---
  'NaOH': '#a3e4d7', 'KOH': '#d7bde2', 'Ca(OH)₂': '#f5cba7', 'LiOH': '#f1948a', 'RbOH': '#d6aedc', 'CsOH': '#e1e1fa',
  'Sr(OH)₂': '#fab4c1', 'Ba(OH)₂': '#fff8dc', 'NH₄OH': '#a1eef2', 'Mg(OH)₂': '#b0e4e6', 'Al(OH)₃': '#d3d5d3',
  'Fe(OH)₂': '#e6c8a7', 'Fe(OH)₃': '#d5954f', 'Cu(OH)₂': '#5692c4', 'Zn(OH)₂': '#8798a9', 'Be(OH)₂': '#f5f5ee',
  'Ni(OH)₂': '#4cd381', 'Co(OH)₂': '#7a6acd', 'Cd(OH)₂': '#ffdf10', 'Mn(OH)₂': '#ffcedb',

  // --- Compounds (Buffers) ---
  'acetate': '#f3d6a3', 'ammonia': '#a3d6f3', 'carbonate': '#d3a3f3', 'phosphate': '#a3f3d6',
};


// Indicator Colors (Bromothymol Blue)
const INDICATOR_COLORS = {
  acid: '#fdfd96', // Yellow
  neutral: '#77dd77', // Green
  base: '#6ca0dc', // Blue
};

const DISSOCIATION_DURATION = 3000; // ms
const FORMING_DURATION = 3000; // ms


// --- Helper Functions ---
const getRandomPosition = (zone: 'left' | 'right' | 'full' = 'full') => {
  let leftRange = [10, 80]; // Full width by default
  if (zone === 'left') {
    leftRange = [5, 40]; // Left half
  } else if (zone === 'right') {
    leftRange = [60, 95]; // Right half
  }
  return {
    top: `${Math.random() * 80 + 10}%`,
    left: `${Math.random() * (leftRange[1] - leftRange[0]) + leftRange[0]}%`,
  };
};

const getIonOffset = (index: number, total: number, radius: number = 3) => {
    if (total <= 1) return { topOffset: 0, leftOffset: 0 };
    
    // For 2 ions, place them side-by-side
    if (total === 2) {
        return {
            topOffset: 0,
            leftOffset: (index === 0 ? -radius : radius)
        }
    }

    // For more ions, distribute them in a circle
    const angle = (index / total) * 2 * Math.PI;
    return {
        topOffset: radius * Math.sin(angle),
        leftOffset: radius * Math.cos(angle)
    };
};

const getColorForPh = (ph: number): string => {
    if (ph < 6.0) return INDICATOR_COLORS.acid;
    if (ph >= 6.0 && ph <= 7.6) return INDICATOR_COLORS.neutral;
    return INDICATOR_COLORS.base;
};

// --- Components ---
interface MoleculeProps {
  type: string;
  isCompound?: boolean;
  isDissociating?: boolean;
  isMerging?: boolean;
  isAssociated?: boolean;
  isProduct?: boolean;
}

const Molecule: FC<MoleculeProps> = ({ type, isCompound = false, isDissociating = false, isMerging = false, isAssociated = false, isProduct = false }) => (
  <div
    className={`molecule ${isCompound ? 'compound' : ''} ${isDissociating ? 'is-dissociating' : ''} ${isMerging ? 'is-merging' : ''} ${isAssociated ? 'associated' : ''} ${isProduct ? 'product' : ''}`}
    style={{ backgroundColor: MOLECULE_COLORS[type] }}
    aria-label={`Molecule of ${type}`}
  >
    {ACIDS[type]?.formula || BASES[type]?.formula || BUFFERS[type]?.formula || type}
  </div>
);

interface ReactantControlsProps {
  titlePrefix: string;
  compoundData: { name: string; molarMass: number };
  values: { moles: number; volume: number };
  onValueChange: (field: 'moles' | 'volume', value: number) => void;
  isDisabled: boolean;
}

const ReactantControls: FC<ReactantControlsProps> = ({ titlePrefix, compoundData, values, onValueChange, isDisabled }) => {
  const { moles, volume } = values;
  const mass = useMemo(() => moles * compoundData.molarMass, [moles, compoundData.molarMass]);
  const molarity = useMemo(() => volume > 0 ? moles / volume : 0, [moles, volume]);

  return (
    <div className="reactant-controls">
      <div className="control-item">
        <label htmlFor={`${titlePrefix}-moles`}>Moles (n)</label>
        <input type="number" id={`${titlePrefix}-moles`} value={moles} min="0.01" max="5" step="0.01" disabled={isDisabled} onChange={e => onValueChange('moles', Number(e.target.value))} />
      </div>
      <div className="control-item">
        <label htmlFor={`${titlePrefix}-volume`}>Volume (V)</label>
        <input type="number" id={`${titlePrefix}-volume`} value={volume} min="0.01" max="2" step="0.01" disabled={isDisabled} onChange={e => onValueChange('volume', Number(e.target.value))} />
      </div>
      <div className="control-item-derived">
        <label>Mass (W)</label>
        <span>{mass.toFixed(2)} g</span>
      </div>
      <div className="control-item-derived">
        <label>Molarity (S)</label>
        <span>{molarity.toFixed(2)} M</span>
      </div>
    </div>
  );
};


interface BeakerProps {
  compoundTypes: Record<string, Record<string, any>>;
  selection: { type: 'acid' | 'base' | 'buffer'; key: string; };
  onSelectionChange: (newSelection: { type: 'acid' | 'base' | 'buffer', key: string }) => void;
  reactantValues: { moles: number; volume: number };
  onReactantValueChange: (field: 'moles' | 'volume', value: number) => void;
  isDisabled: boolean;
}

const Beaker: FC<BeakerProps> = ({ compoundTypes, selection, onSelectionChange, reactantValues, onReactantValueChange, isDisabled }) => {
  const compounds = compoundTypes[selection.type];
  const compoundData = compounds[selection.key];
  const { ions, formula } = compoundData;

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as 'acid' | 'base' | 'buffer';
    const newKey = Object.keys(compoundTypes[newType])[0];
    onSelectionChange({ type: newType, key: newKey });
  };

  const handleKeyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onSelectionChange({ ...selection, key: e.target.value });
  };

  return (
    <div className="beaker-container">
      <h3>{selection.type.charAt(0).toUpperCase() + selection.type.slice(1)} Beaker</h3>
      <div className="beaker-selectors">
        <select value={selection.type} onChange={handleTypeChange} disabled={isDisabled} aria-label="Select reactant type">
          {Object.keys(compoundTypes).map(type => (
            <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
          ))}
        </select>
        <select value={selection.key} onChange={handleKeyChange} disabled={isDisabled} aria-label="Select reactant">
          {Object.entries(compounds).map(([key, value]) => (
            <option key={key} value={key}>{value.name}</option>
          ))}
        </select>
      </div>
      <ReactantControls
        titlePrefix={selection.type}
        compoundData={compoundData}
        values={reactantValues}
        onValueChange={onReactantValueChange}
        isDisabled={isDisabled}
      />
      <div className="structure-diagram" aria-label={`Structure of ${selection.key}`}>
          {formula}
      </div>
      <div className="beaker">
          <div className="liquid"></div>
          <div className="molecules-preview">
            {ions.map((ion, index) => (
              Array.from({ length: Math.min(8, Math.ceil(reactantValues.moles * 20)) }).map((_, i) => (
                <Molecule key={`${ion}-${index}-${i}`} type={ion} />
              ))
            )).flat()}
          </div>
      </div>
    </div>
  );
};


interface InfoPanelProps {
  temperature: number;
  onTemperatureChange: (temp: number) => void;
  requiredTemperature: number;
  isCatalystActive: boolean;
  onCatalystToggle: (active: boolean) => void;
  statusMessage: string;
  isDisabled: boolean;
}

const InfoPanel: FC<InfoPanelProps> = ({ temperature, onTemperatureChange, requiredTemperature, isCatalystActive, onCatalystToggle, statusMessage, isDisabled }) => {
    return (
        <div className="info-panel">
            <div className="control-group">
                <label htmlFor="temperature">🌡️ Temperature</label>
                <span className="temp-readout">{temperature}°C</span>
                <input
                    type="range" id="temperature" min="0" max="100" value={temperature}
                    onChange={(e) => onTemperatureChange(Number(e.target.value))}
                    disabled={isDisabled} aria-label="Set reaction temperature"
                />
            </div>
            <div className="control-group">
                <label htmlFor="catalyst">⚡ Catalyst</label>
                <label className="switch">
                    <input type="checkbox" id="catalyst" checked={isCatalystActive} onChange={(e) => onCatalystToggle(e.target.checked)} disabled={isDisabled} />
                    <span className="slider round"></span>
                </label>
            </div>
            <div className="info-readout">
                <p>Required Temp: {requiredTemperature}°C</p>
                {statusMessage && <p className={`status-message ${statusMessage.includes('low') ? 'warning' : ''}`}>{statusMessage}</p>}
            </div>
        </div>
    )
}

interface ResultsPanelProps {
    results: {
        limitingReactant: string;
        h2oProduced: number; // in moles
        excessReactant: { name: string; amount: number } | null; // amount in moles
    }
}

const ResultsPanel: FC<ResultsPanelProps> = ({ results }) => (
    <div className="results-panel" role="status">
        <h4>Reaction Analysis</h4>
        <p><strong>Limiting Reactant:</strong> {results.limitingReactant}</p>
        {results.h2oProduced > 0 && <p><strong>H₂O Produced:</strong> {results.h2oProduced.toFixed(3)} mol ({(results.h2oProduced * 18.015).toFixed(2)} g)</p>}
        {results.excessReactant && (
            <p><strong>Excess Reactant:</strong> {results.excessReactant.amount.toFixed(3)} mol of {results.excessReactant.name}</p>
        )}
    </div>
);


function App() {
  const [leftBeaker, setLeftBeaker] = useState({ type: 'acid' as 'acid' | 'base' | 'buffer', key: Object.keys(ACIDS)[0] });
  const [rightBeaker, setRightBeaker] = useState({ type: 'base' as 'acid' | 'base' | 'buffer', key: Object.keys(BASES)[0] });
  const [leftParams, setLeftParams] = useState({ moles: 0.1, volume: 0.1 });
  const [rightParams, setRightParams] = useState({ moles: 0.1, volume: 0.1 });
  
  const [simulationState, setSimulationState] = useState<'idle' | 'dissociating' | 'reacting' | 'forming' | 'finished'>('idle');
  const [reactionMolecules, setReactionMolecules] = useState<any[]>([]);
  const [temperature, setTemperature] = useState(25);
  const [isCatalystActive, setIsCatalystActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [reactionResults, setReactionResults] = useState<ResultsPanelProps['results'] | null>(null);
  const [beakerColor, setBeakerColor] = useState(INDICATOR_COLORS.acid);
  const [finalSolutionDescription, setFinalSolutionDescription] = useState('');

  const handleLeftParamsChange = (field: 'moles' | 'volume', value: number) => {
    setLeftParams(prev => ({ ...prev, [field]: value }));
  };

  const handleRightParamsChange = (field: 'moles' | 'volume', value: number) => {
    setRightParams(prev => ({ ...prev, [field]: value }));
  };

  const leftReactantData = COMPOUND_DATA[leftBeaker.type][leftBeaker.key];
  const rightReactantData = COMPOUND_DATA[rightBeaker.type][rightBeaker.key];

  const reactantPair = useMemo(() => {
    const types = [leftBeaker.type, rightBeaker.type].sort();
    const pairKey = types.join('-');
    const isReactive = ['acid-base', 'acid-buffer', 'base-buffer'].includes(pairKey);

    const acidDetails = leftBeaker.type === 'acid' 
      ? { data: leftReactantData, params: leftParams } 
      : rightBeaker.type === 'acid' 
      ? { data: rightReactantData, params: rightParams } 
      : null;

    const baseDetails = leftBeaker.type === 'base' 
      ? { data: leftReactantData, params: leftParams } 
      : rightBeaker.type === 'base' 
      ? { data: rightReactantData, params: rightParams } 
      : null;
    
    const bufferDetails = leftBeaker.type === 'buffer' 
      ? { data: leftReactantData, params: leftParams } 
      : rightBeaker.type === 'buffer' 
      ? { data: rightReactantData, params: rightParams } 
      : null;

    return { pairKey, isReactive, acidDetails, baseDetails, bufferDetails };
  }, [leftBeaker.type, rightBeaker.type, leftReactantData, rightReactantData, leftParams, rightParams]);

  const getSaltFormula = useCallback((acidData: any, baseData: any) => {
    const cation = baseData.ions.filter((i: string) => i !== 'OH⁻')[0]?.replace(/[^a-zA-Z0-9]/g, '');
    const anion = acidData.ions.filter((i: string) => i !== 'H⁺')[0]?.replace(/[^a-zA-Z0-9]/g, '');
    return `${cation}${anion}`;
  }, []);
  

  const handleStart = () => {
    setStatusMessage('');
    const requiredTempSource = reactantPair.acidDetails?.data || reactantPair.baseDetails?.data || reactantPair.bufferDetails?.data;
    const requiredTemp = (requiredTempSource && 'requiredTemperature' in requiredTempSource) ? (requiredTempSource as typeof ACIDS['string']).requiredTemperature : 25;

    if (temperature < requiredTemp) {
        setStatusMessage(`Temperature is too low. Requires ${requiredTemp}°C.`);
        return;
    }

    let calculatedReactionTime = Math.max(5000, 10000 - (temperature - requiredTemp) * 100);
    if(isCatalystActive) calculatedReactionTime /= 3;
    setReactionTime(calculatedReactionTime);
    setSimulationState('dissociating');

    const numLeftMolecules = Math.min(10, Math.ceil(leftParams.moles * 30));
    const numRightMolecules = Math.min(10, Math.ceil(rightParams.moles * 30));

    const initialMolecules = [
      ...Array.from({ length: numLeftMolecules }, (_, i) => ({ id: `left-${i}`, type: leftBeaker.key, isCompound: true, position: getRandomPosition('left'), ions: leftReactantData.ions, compoundType: leftBeaker.type })),
      ...Array.from({ length: numRightMolecules }, (_, i) => ({ id: `right-${i}`, type: rightBeaker.key, isCompound: true, position: getRandomPosition('right'), ions: rightReactantData.ions, compoundType: rightBeaker.type })),
    ];
    setReactionMolecules(initialMolecules);
  };

  const handleReset = () => {
    setSimulationState('idle');
    setReactionMolecules([]);
    setStatusMessage('');
    setReactionTime(null);
    setReactionResults(null);
    setBeakerColor(INDICATOR_COLORS.acid);
    setTemperature(25);
    setLeftParams({ moles: 0.1, volume: 0.1 });
    setRightParams({ moles: 0.1, volume: 0.1 });
    setIsCatalystActive(false);
    setFinalSolutionDescription('');
  };

  useEffect(() => {
    if (simulationState === 'dissociating') {
      const timer = setTimeout(() => {
        const { acidDetails, baseDetails, bufferDetails } = reactantPair;
        
        let hMoles = acidDetails ? acidDetails.params.moles * (acidDetails.data as typeof ACIDS[string]).protons : 0;
        let ohMoles = baseDetails ? baseDetails.params.moles * (baseDetails.data as typeof BASES[string]).hydroxides : 0;
        let bufferAcidCapacity = bufferDetails ? bufferDetails.params.moles : 0;
        let bufferBaseCapacity = bufferDetails ? bufferDetails.params.moles : 0;

        let reactingSpecies1Type: string = '', reactingSpecies2Type: string = '', productType: string = '';

        let limitingReactant = 'N/A', h2oProduced = 0;
        let excessReactant: { name: string; amount: number; } | null = null;
        let finalColor = INDICATOR_COLORS.neutral;
        let finalDesc = '';
        
        // --- Reaction Logic ---
        if(acidDetails && baseDetails) { // Acid-Base
            h2oProduced = Math.min(hMoles, ohMoles);
            reactingSpecies1Type = 'H⁺'; reactingSpecies2Type = 'OH⁻'; productType = 'H₂O';
            if (hMoles < ohMoles) {
                limitingReactant = acidDetails.data.name;
                excessReactant = { name: 'OH⁻ ions', amount: ohMoles - hMoles };
                finalColor = INDICATOR_COLORS.base;
            } else if (ohMoles < hMoles) {
                limitingReactant = baseDetails.data.name;
                excessReactant = { name: 'H⁺ ions', amount: hMoles - ohMoles };
                finalColor = INDICATOR_COLORS.acid;
            } else {
                limitingReactant = 'None (Perfect Stoichiometry)';
            }
            finalDesc = `Aqueous solution of ${getSaltFormula(acidDetails.data, baseDetails.data)}`;

        } else if (acidDetails && bufferDetails) { // Acid-Buffer
            const bufferData = bufferDetails.data as typeof BUFFERS[string];
            reactingSpecies1Type = 'H⁺'; reactingSpecies2Type = bufferData.components[1]; productType = bufferData.components[0];
            
            if (hMoles < bufferBaseCapacity) {
                limitingReactant = acidDetails.data.name;
                excessReactant = { name: 'Buffer Capacity', amount: bufferBaseCapacity - hMoles };
                finalColor = getColorForPh(bufferData.ph); // Buffer resists pH change
                finalDesc = `${bufferData.name} maintains its pH.`;
            } else {
                limitingReactant = `${bufferData.name} Buffer`;
                excessReactant = { name: 'H⁺ ions', amount: hMoles - bufferBaseCapacity };
                finalColor = INDICATOR_COLORS.acid; // Buffer overwhelmed
                finalDesc = `The buffer capacity was exceeded by excess ${acidDetails.data.name}.`;
            }

        } else if (baseDetails && bufferDetails) { // Base-Buffer
            const bufferData = bufferDetails.data as typeof BUFFERS[string];
            h2oProduced = Math.min(ohMoles, bufferAcidCapacity);
            reactingSpecies1Type = 'OH⁻'; reactingSpecies2Type = bufferData.components[0]; productType = bufferData.components[1];

            if (ohMoles < bufferAcidCapacity) {
                limitingReactant = baseDetails.data.name;
                excessReactant = { name: 'Buffer Capacity', amount: bufferAcidCapacity - ohMoles };
                finalColor = getColorForPh(bufferData.ph); // Buffer resists pH change
                finalDesc = `${bufferData.name} maintains its pH.`;
            } else {
                limitingReactant = `${bufferData.name} Buffer`;
                excessReactant = { name: 'OH⁻ ions', amount: ohMoles - bufferAcidCapacity };
                finalColor = INDICATOR_COLORS.base; // Buffer overwhelmed
                finalDesc = `The buffer capacity was exceeded by excess ${baseDetails.data.name}.`;
            }
        }

        setBeakerColor(finalColor);
        setFinalSolutionDescription(finalDesc);
        setReactionResults({ limitingReactant, h2oProduced, excessReactant });

        setReactionMolecules(currentMolecules => {
          let ionId = 0;
          const ions = currentMolecules.flatMap(compound => 
            compound.ions.map((ion: string, index: number) => {
              const { topOffset, leftOffset } = getIonOffset(index, compound.ions.length);
              return { id: `ion-${ionId++}`, type: ion, position: { top: `${parseFloat(compound.position.top) + topOffset}%`, left: `${parseFloat(compound.position.left) + leftOffset}%` } };
            })
          );
          
          const species1 = ions.filter(i => i.type === reactingSpecies1Type);
          const species2 = ions.filter(i => i.type === reactingSpecies2Type);
          const others = ions.filter(i => i.type !== reactingSpecies1Type && i.type !== reactingSpecies2Type);

          const pairedMolecules: any[] = [];
          const numReactions = Math.min(species1.length, species2.length);
  
          for (let i = 0; i < numReactions; i++) {
              const meetingPoint = getRandomPosition();
              pairedMolecules.push({ ...species1.pop(), isPaired: true, isReacting: true, targetPosition: meetingPoint, productType });
              pairedMolecules.push({ ...species2.pop(), isPaired: true, isReacting: true, targetPosition: meetingPoint, productType });
          }
            // For acid-base, pair spectator ions
            if (acidDetails && baseDetails) {
              const cations = others.filter(m => m.type.includes('⁺'));
              const anions = others.filter(m => m.type.includes('⁻'));
              const numSaltPairs = Math.min(cations.length, anions.length);
              for (let i = 0; i < numSaltPairs; i++) {
                  const meetingPoint = getRandomPosition();
                  const cationTarget = { top: `calc(${meetingPoint.top} - 2.5%)`, left: `calc(${meetingPoint.left} - 2.5%)` };
                  const anionTarget = { top: `calc(${meetingPoint.top} + 2.5%)`, left: `calc(${meetingPoint.left} + 2.5%)` };
                  pairedMolecules.push({ ...cations.pop(), isPaired: true, isSpectator: true, targetPosition: cationTarget });
                  pairedMolecules.push({ ...anions.pop(), isPaired: true, isSpectator: true, targetPosition: anionTarget });
              }
              others.splice(0, others.length, ...cations, ...anions);
            }
  
          return [...pairedMolecules, ...species1, ...species2, ...others];
        });
        setSimulationState('reacting');
      }, DISSOCIATION_DURATION);
      return () => clearTimeout(timer);
    }
  }, [simulationState, reactantPair, getSaltFormula]);

  useEffect(() => {
    if (simulationState === 'reacting' && reactionTime) {
      const attractionDelay = 2500;
      const moveTimer = setTimeout(() => {
        queueMicrotask(() => {
          setReactionMolecules(currentMolecules => currentMolecules.map(m => m.isPaired ? { ...m, position: m.targetPosition } : m));
        });
      }, attractionDelay);
      const formingTimer = setTimeout(() => setSimulationState('forming'), attractionDelay + reactionTime + 50);
      return () => { clearTimeout(moveTimer); clearTimeout(formingTimer); };
    }
  }, [simulationState, reactionTime]);

  useEffect(() => {
      if(simulationState === 'forming') {
          setReactionMolecules(currentMolecules => {
              const products: any[] = [];
              const reactingPairs = new Map();
              const updatedMolecules = currentMolecules.map(m => {
                  if (m.isReacting) {
                      const key = `${m.targetPosition.top}-${m.targetPosition.left}`;
                      if (!reactingPairs.has(key)) reactingPairs.set(key, []);
                      reactingPairs.get(key).push(m);
                      return { ...m, isMerging: true };
                  }
                  return m;
              });
              let productId = 0;
              reactingPairs.forEach(pair => {
                  if (pair.length > 0) {
                    const productType = pair[0].productType;
                    products.push({ id: `prod-${productId++}`, type: productType, position: pair[0].targetPosition, isProduct: true });
                    // For Base + Buffer, need to produce water as well
                    if(productType !== 'H₂O' && pair.some((p: any) => p.type === 'OH⁻')) {
                        const offsetPosition = { ...pair[0].targetPosition, left: `calc(${pair[0].targetPosition.left} + 5%)`};
                        products.push({ id: `h2o-${productId++}`, type: 'H₂O', position: offsetPosition, isProduct: true });
                    }
                  }
              });
              return [...updatedMolecules, ...products];
          });

          const timer = setTimeout(() => {
            setReactionMolecules(currentMolecules => {
                const finalMolecules = currentMolecules.filter(m => !m.isMerging);
                return finalMolecules.map(m => m.isSpectator ? { ...m, isAssociated: true } : m);
            });
            setSimulationState('finished');
          }, FORMING_DURATION);
          return () => clearTimeout(timer);
      }
  }, [simulationState, reactionResults]);
  
  const getReactionEquation = useCallback(() => {
    const { pairKey, acidDetails, baseDetails, bufferDetails } = reactantPair;
    switch(pairKey) {
        case 'acid-base':
            if (!acidDetails || !baseDetails) return "Loading...";
            return `${acidDetails.data.name} + ${baseDetails.data.name} → H₂O + ${getSaltFormula(acidDetails.data, baseDetails.data)}`;
        case 'acid-buffer':
            if (!acidDetails || !bufferDetails) return "Loading...";
            const bufferDataForAcid = bufferDetails.data as typeof BUFFERS[string];
            return `${acidDetails.data.name} + ${bufferDataForAcid.components[1]} (Buffer) → ${bufferDataForAcid.components[0]}`;
        case 'base-buffer':
            if (!baseDetails || !bufferDetails) return "Loading...";
            const bufferDataForBase = bufferDetails.data as typeof BUFFERS[string];
            return `${baseDetails.data.name} + ${bufferDataForBase.components[0]} (Buffer) → H₂O + ${bufferDataForBase.components[1]}`;
        case 'acid-acid':
            return "No reaction is expected between two acids.";
        case 'base-base':
            return "No reaction is expected between two bases.";
        case 'buffer-buffer':
            return "Mixing buffers results in a new equilibrium, not a simple reaction.";
        default:
            return "Select a valid pair of reactants for simulation.";
    }
  }, [reactantPair, getSaltFormula]);

  const transitionDuration = reactionTime ? `${reactionTime / 1000}s` : '1s';

  return (
    <div className="container">
      <header>
        <h1>Chemistry Reaction Simulator</h1>
        <p>Select reactants, adjust conditions (n, V, Temp), and observe the neutralization reaction.</p>
      </header>

      <div className="simulation-area">
        <Beaker compoundTypes={COMPOUND_DATA} selection={leftBeaker} onSelectionChange={setLeftBeaker} reactantValues={leftParams} onReactantValueChange={handleLeftParamsChange} isDisabled={simulationState !== 'idle'} />
        
        <div className="reaction-hub">
           <div className="reaction-equation" role="status">{getReactionEquation()}</div>
           <div className="simulation-core">
              <div className={`reaction-beaker state-${simulationState}`} style={{ backgroundColor: beakerColor }} aria-live="polite">
                <div className="liquid reaction-liquid"></div>
                {reactionMolecules.map(mol => (
                  <div key={mol.id} style={{ ...mol.position, transition: `top ${transitionDuration} ease-in, left ${transitionDuration} ease-in, transform 0.5s ease` }} className={`molecule-wrapper ${simulationState === 'reacting' && mol.isPaired ? 'is-attracting' : ''}`}>
                      <Molecule 
                        type={mol.type} 
                        isCompound={mol.isCompound}
                        isDissociating={simulationState === 'dissociating' && mol.isCompound}
                        isMerging={mol.isMerging}
                        isAssociated={mol.isAssociated}
                        isProduct={mol.isProduct}
                      />
                  </div>
                ))}
                {simulationState === 'idle' && !statusMessage && <p className="placeholder">Adjust conditions and start the reaction</p>}
                {simulationState === 'dissociating' && <p className="placeholder">Dissociating molecules...</p>}
                {simulationState === 'reacting' && <p className="placeholder">Ions attracting...</p>}
                {simulationState === 'forming' && <p className="placeholder">Forming products...</p>}
                {simulationState === 'finished' && <div className="final-solution-description">{finalSolutionDescription}</div>}
              </div>
              <InfoPanel 
                temperature={temperature} onTemperatureChange={setTemperature}
                requiredTemperature={(reactantPair.acidDetails?.data && 'requiredTemperature' in reactantPair.acidDetails.data) ? (reactantPair.acidDetails.data as any).requiredTemperature : 25}
                isCatalystActive={isCatalystActive} onCatalystToggle={setIsCatalystActive}
                statusMessage={statusMessage}
                isDisabled={simulationState !== 'idle'}
              />
           </div>
          {simulationState === 'finished' && reactionResults && <ResultsPanel results={reactionResults} />}
        </div>
        
        <Beaker compoundTypes={COMPOUND_DATA} selection={rightBeaker} onSelectionChange={setRightBeaker} reactantValues={rightParams} onReactantValueChange={handleRightParamsChange} isDisabled={simulationState !== 'idle'} />
      </div>

      <div className="controls">
        <button onClick={handleStart} disabled={simulationState !== 'idle' || !reactantPair.isReactive}>
          {simulationState === 'idle' ? (reactantPair.isReactive ? 'Start Reaction' : 'Invalid Pair') : 'Running...'}
        </button>
        <button onClick={handleReset} disabled={simulationState === 'idle'}>
          Reset Simulation
        </button>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<App />);
