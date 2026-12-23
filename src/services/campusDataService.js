import { indoorLocationData } from '../indoorLocationData.js';

// Storage keys
const STORAGE_KEYS = {
  NODES: 'kce_campus_nodes_v2',
  ADJACENCY: 'kce_campus_adjacency_v2',
  LOCATION_DATA: 'kce_campus_locations_v2',
  ENTRANCE_MAP: 'kce_campus_entrances_v2',
  CUSTOM_METADATA: 'kce_campus_meta_v2',
};

// Event dispatched when data changes
export const CAMPUS_DATA_UPDATED_EVENT = 'kce_campus_data_updated';

// Helper: Haversine distance in meters
export const calculateDistanceMeters = (lat1, lon1, lat2, lon2) => {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 0;
  const R = 6371e3;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
};

class CampusDataService {
  constructor() {
    this._listeners = new Set();
    this._initialized = false;
    this._nodes = null;
    this._adjacency = null;
    this._locationData = null;
    this._entranceMap = null;
    this._defaults = null;
  }

  /**
   * Initializes state with defaults if not already loaded
   */
  init(defaults) {
    if (this._initialized) return;

    this._defaults = defaults;
    this._loadFromStorage();
    this._initialized = true;

    // Listen to cross-tab updates
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (Object.values(STORAGE_KEYS).includes(e.key)) {
          this._loadFromStorage();
          this._notifyListeners();
        }
      });
    }
  }

  _loadFromStorage() {
    try {
      const storedNodes = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.NODES) : null;
      const storedAdj = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.ADJACENCY) : null;
      const storedLoc = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.LOCATION_DATA) : null;
      const storedEnt = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.ENTRANCE_MAP) : null;

      this._nodes = storedNodes ? JSON.parse(storedNodes) : { ...this._defaults?.nodes };
      this._adjacency = storedAdj ? JSON.parse(storedAdj) : { ...this._defaults?.adjacency };
      this._locationData = storedLoc
        ? JSON.parse(storedLoc)
        : { ...(this._defaults?.locationData || {}), ...indoorLocationData };
      this._entranceMap = storedEnt ? JSON.parse(storedEnt) : { ...this._defaults?.ENTRANCE_MAP };
    } catch (e) {
      console.warn('CampusDataService failed to read localStorage, using defaults:', e);
      this._nodes = { ...this._defaults?.nodes };
      this._adjacency = { ...this._defaults?.adjacency };
      this._locationData = { ...(this._defaults?.locationData || {}), ...indoorLocationData };
      this._entranceMap = { ...this._defaults?.ENTRANCE_MAP };
    }
  }

  _persist() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.NODES, JSON.stringify(this._nodes));
        localStorage.setItem(STORAGE_KEYS.ADJACENCY, JSON.stringify(this._adjacency));
        localStorage.setItem(STORAGE_KEYS.LOCATION_DATA, JSON.stringify(this._locationData));
        localStorage.setItem(STORAGE_KEYS.ENTRANCE_MAP, JSON.stringify(this._entranceMap));
        localStorage.setItem(
          STORAGE_KEYS.CUSTOM_METADATA,
          JSON.stringify({ lastModified: new Date().toISOString() })
        );
      }
    } catch (e) {
      console.error('CampusDataService persist error:', e);
    }
    this._notifyListeners();
  }

  _notifyListeners() {
    this._listeners.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error('Error in campus data listener:', err);
      }
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(CAMPUS_DATA_UPDATED_EVENT));
    }
  }

  subscribe(callback) {
    this._listeners.add(callback);
    return () => {
      this._listeners.delete(callback);
    };
  }

  // --- GETTERS ---
  getNodes() {
    if (!this._initialized && this._defaults) this.init(this._defaults);
    return this._nodes || this._defaults?.nodes || {};
  }

  getAdjacency() {
    if (!this._initialized && this._defaults) this.init(this._defaults);
    return this._adjacency || this._defaults?.adjacency || {};
  }

  getLocationData() {
    if (!this._initialized && this._defaults) this.init(this._defaults);
    return this._locationData || this._defaults?.locationData || {};
  }

  getEntranceMap() {
    if (!this._initialized && this._defaults) this.init(this._defaults);
    return this._entranceMap || this._defaults?.ENTRANCE_MAP || {};
  }

  getEntranceNode(destId) {
    const entMap = this.getEntranceMap();
    if (entMap[destId]) return entMap[destId];
    const adj = this.getAdjacency();
    if (adj[destId]) return destId;
    return destId;
  }

  // --- BLOCK CRUD ---
  addOrUpdateBlock({
    id,
    name,
    category = 'block',
    lat,
    lon,
    entranceNode,
    opens = 8,
    closes = 18,
    type = 'destination',
    description = '',
    facilities = [],
    departments = [],
    parentBuilding = '',
    floor = 0,
    roomType = '',
  }) {
    if (!id || !name) {
      throw new Error('Block ID and Name are required');
    }

    const cleanId = id.trim().replace(/\s+/g, '');
    const cleanLat = parseFloat(lat);
    const cleanLon = parseFloat(lon);

    if (isNaN(cleanLat) || isNaN(cleanLon)) {
      throw new Error('Valid latitude and longitude are required');
    }

    // Ensure state is populated
    this.getNodes();
    this.getLocationData();
    this.getAdjacency();
    this.getEntranceMap();

    // 1. Update/Add in locationData
    this._locationData[cleanId] = {
      ...(this._locationData[cleanId] || {}),
      id: cleanId,
      name: name.trim(),
      category: category.toLowerCase(),
      opens: parseInt(opens, 10) || 8,
      closes: parseInt(closes, 10) || 18,
      type: type || 'destination',
      description: description.trim(),
      facilities: Array.isArray(facilities)
        ? facilities
        : typeof facilities === 'string'
        ? facilities.split(',').map((f) => f.trim()).filter(Boolean)
        : [],
      departments: Array.isArray(departments)
        ? departments
        : typeof departments === 'string'
        ? departments.split(',').map((d) => d.trim()).filter(Boolean)
        : [],
      parentBuilding: parentBuilding || undefined,
      floor: floor !== undefined ? parseInt(floor, 10) : undefined,
      roomType: roomType || undefined,
      indoorLocations: this._locationData[cleanId]?.indoorLocations || [],
      customAdded: true,
      updatedAt: new Date().toISOString(),
    };

    // 2. Update/Add node coordinates
    this._nodes[cleanId] = {
      lat: cleanLat,
      lon: cleanLon,
    };

    // 3. Update entrance node mapping
    if (entranceNode && entranceNode.trim()) {
      const cleanEntrance = entranceNode.trim();
      this._entranceMap[cleanId] = cleanEntrance;

      // Ensure entrance node exists in nodes
      if (!this._nodes[cleanEntrance]) {
        this._nodes[cleanEntrance] = { lat: cleanLat, lon: cleanLon };
      }
      if (!this._adjacency[cleanEntrance]) {
        this._adjacency[cleanEntrance] = [];
      }
    } else {
      // If no explicit entrance, point to itself or closest routable node
      if (!this._entranceMap[cleanId]) {
        this._entranceMap[cleanId] = cleanId;
      }
      if (!this._adjacency[cleanId]) {
        this._adjacency[cleanId] = [];
      }
    }

    this._persist();
    return this._locationData[cleanId];
  }

  renameBlock(blockId, newName, extraFields = {}) {
    if (!this._locationData[blockId]) {
      throw new Error(`Block ${blockId} does not exist`);
    }
    this._locationData[blockId].name = newName.trim();
    if (extraFields.category) this._locationData[blockId].category = extraFields.category.toLowerCase();
    if (extraFields.description !== undefined) this._locationData[blockId].description = extraFields.description.trim();
    if (extraFields.opens !== undefined) this._locationData[blockId].opens = parseInt(extraFields.opens, 10);
    if (extraFields.closes !== undefined) this._locationData[blockId].closes = parseInt(extraFields.closes, 10);
    this._locationData[blockId].updatedAt = new Date().toISOString();
    this._persist();
    return this._locationData[blockId];
  }

  deleteBlock(blockId) {
    this.getLocationData();
    delete this._locationData[blockId];
    delete this._entranceMap[blockId];

    // If node was only a label-node with no adjacency, remove it
    if (this._nodes[blockId] && (!this._adjacency[blockId] || this._adjacency[blockId].length === 0)) {
      delete this._nodes[blockId];
      delete this._adjacency[blockId];
    }

    this._persist();
    return true;
  }

  // --- NODE CRUD ---
  addOrUpdateNode(nodeId, lat, lon) {
    if (!nodeId) throw new Error('Node ID is required');
    const cleanId = nodeId.trim().replace(/\s+/g, '');
    const cleanLat = parseFloat(lat);
    const cleanLon = parseFloat(lon);

    if (isNaN(cleanLat) || isNaN(cleanLon)) {
      throw new Error('Valid latitude and longitude are required');
    }

    this.getNodes();
    this.getAdjacency();

    this._nodes[cleanId] = { lat: cleanLat, lon: cleanLon };
    if (!this._adjacency[cleanId]) {
      this._adjacency[cleanId] = [];
    }

    this._persist();
    return this._nodes[cleanId];
  }

  renameNode(oldId, newId) {
    this.getNodes();
    this.getAdjacency();
    this.getEntranceMap();
    this.getLocationData();

    if (!this._nodes[oldId]) {
      throw new Error(`Node ${oldId} not found`);
    }
    const cleanNew = newId.trim().replace(/\s+/g, '');
    if (oldId === cleanNew) return;

    if (this._nodes[cleanNew]) {
      throw new Error(`Node ${cleanNew} already exists`);
    }

    // Move coordinates
    this._nodes[cleanNew] = this._nodes[oldId];
    delete this._nodes[oldId];

    // Move adjacency list
    const outgoing = this._adjacency[oldId] || [];
    this._adjacency[cleanNew] = outgoing;
    delete this._adjacency[oldId];

    // Replace oldId in all other nodes' adjacency lists
    Object.keys(this._adjacency).forEach((k) => {
      this._adjacency[k] = this._adjacency[k].map((neighbor) =>
        neighbor === oldId ? cleanNew : neighbor
      );
    });

    // Update ENTRANCE_MAP values and keys
    Object.keys(this._entranceMap).forEach((dest) => {
      if (this._entranceMap[dest] === oldId) {
        this._entranceMap[dest] = cleanNew;
      }
    });
    if (this._entranceMap[oldId]) {
      this._entranceMap[cleanNew] = this._entranceMap[oldId];
      delete this._entranceMap[oldId];
    }

    // Update locationData key if identical
    if (this._locationData[oldId]) {
      this._locationData[cleanNew] = { ...this._locationData[oldId], id: cleanNew };
      delete this._locationData[oldId];
    }

    this._persist();
  }

  deleteNode(nodeId) {
    this.getNodes();
    this.getAdjacency();
    this.getEntranceMap();

    delete this._nodes[nodeId];
    delete this._adjacency[nodeId];

    // Remove from other nodes' adjacency lists
    Object.keys(this._adjacency).forEach((k) => {
      this._adjacency[k] = (this._adjacency[k] || []).filter((neighbor) => neighbor !== nodeId);
    });

    // Clean entrance map
    Object.keys(this._entranceMap).forEach((dest) => {
      if (this._entranceMap[dest] === nodeId) {
        delete this._entranceMap[dest];
      }
    });
    delete this._entranceMap[nodeId];

    this._persist();
  }

  // --- ROUTE (EDGE) CRUD ---
  addRoute(fromNode, toNode, bidirectional = true) {
    const from = fromNode?.trim();
    const to = toNode?.trim();

    if (!from || !to) throw new Error('Both From and To nodes are required');
    if (from === to) throw new Error('Cannot connect a node to itself');

    this.getNodes();
    this.getAdjacency();

    if (!this._nodes[from]) throw new Error(`Node ${from} does not exist in graph`);
    if (!this._nodes[to]) throw new Error(`Node ${to} does not exist in graph`);

    if (!this._adjacency[from]) this._adjacency[from] = [];
    if (!this._adjacency[to]) this._adjacency[to] = [];

    if (!this._adjacency[from].includes(to)) {
      this._adjacency[from].push(to);
    }

    if (bidirectional && !this._adjacency[to].includes(from)) {
      this._adjacency[to].push(from);
    }

    this._persist();
    return true;
  }

  removeRoute(fromNode, toNode, bidirectional = true) {
    const from = fromNode?.trim();
    const to = toNode?.trim();

    if (!from || !to) return false;

    this.getAdjacency();

    if (this._adjacency[from]) {
      this._adjacency[from] = this._adjacency[from].filter((n) => n !== to);
    }

    if (bidirectional && this._adjacency[to]) {
      this._adjacency[to] = this._adjacency[to].filter((n) => n !== from);
    }

    this._persist();
    return true;
  }

  // --- STATS & AUDIT ---
  getNetworkAudit() {
    const nodes = this.getNodes();
    const adjacency = this.getAdjacency();
    const locations = this.getLocationData();
    const entranceMap = this.getEntranceMap();

    const nodeKeys = Object.keys(nodes);
    const orphanNodes = [];
    const disconnectedBuildings = [];
    let totalEdges = 0;

    nodeKeys.forEach((nodeId) => {
      const neighbors = adjacency[nodeId] || [];
      totalEdges += neighbors.length;
      if (neighbors.length === 0) {
        orphanNodes.push(nodeId);
      }
    });

    // Check buildings that can't be navigated to
    Object.values(locations).forEach((loc) => {
      if (loc.type === 'destination') {
        const ent = entranceMap[loc.id] || (adjacency[loc.id] ? loc.id : null);
        if (!ent || !nodes[ent] || !adjacency[ent] || adjacency[ent].length === 0) {
          disconnectedBuildings.push(loc.id);
        }
      }
    });

    return {
      totalNodes: nodeKeys.length,
      totalEdges: Math.round(totalEdges / 2),
      totalBuildings: Object.values(locations).filter((l) => l.type === 'destination').length,
      totalIndoor: Object.values(locations).filter((l) => l.type === 'indoor').length,
      orphanNodes,
      disconnectedBuildings,
      isClean: orphanNodes.length === 0 && disconnectedBuildings.length === 0,
    };
  }

  // --- BACKUP & SYNC ---
  exportJSON() {
    return JSON.stringify(
      {
        version: '2.0.0',
        exportedAt: new Date().toISOString(),
        nodes: this.getNodes(),
        adjacency: this.getAdjacency(),
        locationData: this.getLocationData(),
        ENTRANCE_MAP: this.getEntranceMap(),
      },
      null,
      2
    );
  }

  importJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.nodes || !parsed.adjacency || !parsed.locationData) {
        throw new Error('Invalid format: Missing nodes, adjacency, or locationData');
      }

      this._nodes = parsed.nodes;
      this._adjacency = parsed.adjacency;
      this._locationData = parsed.locationData;
      this._entranceMap = parsed.ENTRANCE_MAP || {};

      this._persist();
      return true;
    } catch (e) {
      throw new Error(`Import failed: ${e.message}`);
    }
  }

  resetToDefaults() {
    if (typeof localStorage !== 'undefined') {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    }
    this._nodes = { ...this._defaults?.nodes };
    this._adjacency = { ...this._defaults?.adjacency };
    this._locationData = { ...(this._defaults?.locationData || {}), ...indoorLocationData };
    this._entranceMap = { ...this._defaults?.ENTRANCE_MAP };
    this._persist();
    return true;
  }
}

export const campusDataService = new CampusDataService();
