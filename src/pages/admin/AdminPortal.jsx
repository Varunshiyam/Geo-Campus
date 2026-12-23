import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  campusDataService,
  calculateDistanceMeters,
  CAMPUS_DATA_UPDATED_EVENT,
} from '../../services/campusDataService';
import './AdminPortal.css';

import {
  FaShieldAlt,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaMapMarkerAlt,
  FaRoute,
  FaDownload,
  FaUpload,
  FaUndo,
  FaCheck,
  FaTimes,
  FaLayerGroup,
  FaCrosshairs,
  FaCopy,
  FaBuilding,
  FaCode,
  FaArrowLeft,
  FaCheckCircle,
  FaExclamationTriangle,
  FaNetworkWired,
  FaMap,
  FaSlidersH,
  FaClock,
} from 'react-icons/fa';

export default function AdminPortal() {
  const navigate = useNavigate();

  // Active Tab
  const [activeTab, setActiveTab] = useState('studio'); // 'studio' | 'blocks' | 'routes' | 'nodes' | 'backup'

  // Data State from Service
  const [nodes, setNodes] = useState(() => campusDataService.getNodes());
  const [adjacency, setAdjacency] = useState(() => campusDataService.getAdjacency());
  const [locationData, setLocationData] = useState(() => campusDataService.getLocationData());
  const [entranceMap, setEntranceMap] = useState(() => campusDataService.getEntranceMap());
  const [audit, setAudit] = useState(() => campusDataService.getNetworkAudit());

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Sync data whenever campusDataService updates
  const refreshData = useCallback(() => {
    setNodes({ ...campusDataService.getNodes() });
    setAdjacency({ ...campusDataService.getAdjacency() });
    setLocationData({ ...campusDataService.getLocationData() });
    setEntranceMap({ ...campusDataService.getEntranceMap() });
    setAudit(campusDataService.getNetworkAudit());
  }, []);

  useEffect(() => {
    const unsub = campusDataService.subscribe(refreshData);
    window.addEventListener(CAMPUS_DATA_UPDATED_EVENT, refreshData);
    return () => {
      unsub();
      window.removeEventListener(CAMPUS_DATA_UPDATED_EVENT, refreshData);
    };
  }, [refreshData]);

  // --- MAP STUDIO STATE ---
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersGroupRef = useRef(null);

  // Map Tools: 'inspect' | 'add_node' | 'add_block' | 'connect_route'
  const [mapTool, setMapTool] = useState('inspect');
  const [connectStartNode, setConnectStartNode] = useState(null);
  const [mapCursorCoords, setMapCursorCoords] = useState(null);

  // Layer Toggles
  const [showNodesLayer, setShowNodesLayer] = useState(true);
  const [showRoutesLayer, setShowRoutesLayer] = useState(true);
  const [showBlocksLayer, setShowBlocksLayer] = useState(true);

  // --- SEARCH & FILTER STATES ---
  const [blockSearch, setBlockSearch] = useState('');
  const [blockCategoryFilter, setBlockCategoryFilter] = useState('all');
  const [routeSearch, setRouteSearch] = useState('');
  const [nodeSearch, setNodeSearch] = useState('');

  // --- MODALS STATE ---
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [blockForm, setBlockForm] = useState({
    id: '',
    name: '',
    category: 'block',
    lat: '',
    lon: '',
    entranceNode: '',
    opens: 8,
    closes: 18,
    description: '',
    facilities: '',
    departments: '',
  });

  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [routeForm, setRouteForm] = useState({
    from: '',
    to: '',
    bidirectional: true,
  });

  const [nodeModalOpen, setNodeModalOpen] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState(null);
  const [nodeForm, setNodeForm] = useState({
    id: '',
    lat: '',
    lon: '',
  });

  const [renameRouteNodeModal, setRenameRouteNodeModal] = useState(false);
  const [renameRouteTarget, setRenameRouteTarget] = useState({ oldId: '', newId: '' });

  const [generatedCode, setGeneratedCode] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);

  // --- INITIALIZE LEAFLET MAP IN STUDIO ---
  useEffect(() => {
    if (activeTab !== 'studio' || !mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [10.8788, 77.0210],
        zoom: 17,
        minZoom: 16,
        maxZoom: 20,
        zoomControl: false,
      });

      // Sleek dark CartoDB tiles
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          maxZoom: 20,
        }
      ).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      layersGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      // Track cursor coordinates
      map.on('mousemove', (e) => {
        setMapCursorCoords({
          lat: e.latlng.lat.toFixed(6),
          lon: e.latlng.lng.toFixed(6),
        });
      });

      // Handle map clicks for adding blocks/nodes or connecting routes
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;

        if (mapTool === 'add_block') {
          setEditingBlock(null);
          setBlockForm({
            id: `Block_${Math.floor(1000 + Math.random() * 9000)}`,
            name: '',
            category: 'block',
            lat: lat.toFixed(6),
            lon: lng.toFixed(6),
            entranceNode: '',
            opens: 8,
            closes: 18,
            description: '',
            facilities: '',
            departments: '',
          });
          setBlockModalOpen(true);
        } else if (mapTool === 'add_node') {
          setEditingNodeId(null);
          setNodeForm({
            id: `N_${Math.floor(100 + Math.random() * 900)}`,
            lat: lat.toFixed(6),
            lon: lng.toFixed(6),
          });
          setNodeModalOpen(true);
        }
      });
    }

    // Force map to adapt to container layout
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);

    return () => {
      // Keep instance alive or clean on unmount
    };
  }, [activeTab, mapTool]);

  // --- RENDER MAP LAYERS (NODES, ROUTES, BLOCKS) ---
  useEffect(() => {
    if (!mapInstanceRef.current || !layersGroupRef.current) return;
    const group = layersGroupRef.current;
    group.clearLayers();

    const drawnEdges = new Set();

    // 1. Render Routes (Polylines)
    if (showRoutesLayer) {
      Object.keys(adjacency).forEach((fromId) => {
        const fromNode = nodes[fromId];
        if (!fromNode) return;

        (adjacency[fromId] || []).forEach((toId) => {
          const toNode = nodes[toId];
          if (!toNode) return;

          const edgeKey = [fromId, toId].sort().join('---');
          if (drawnEdges.has(edgeKey)) return;
          drawnEdges.add(edgeKey);

          const distance = calculateDistanceMeters(
            fromNode.lat,
            fromNode.lon,
            toNode.lat,
            toNode.lon
          );

          const polyline = L.polyline(
            [
              [fromNode.lat, fromNode.lon],
              [toNode.lat, toNode.lon],
            ],
            {
              color: '#38bdf8',
              weight: 3.5,
              opacity: 0.8,
              dashArray: null,
            }
          ).addTo(group);

          polyline.bindPopup(`
            <div class="admin-map-popup">
              <span class="popup-tag route-tag">WALKWAY ROUTE</span>
              <h4>${fromId} ⟷ ${toId}</h4>
              <p>Distance: <strong>${distance} meters</strong></p>
              <div class="popup-actions">
                <button id="del-route-${fromId}-${toId}" class="popup-btn danger">Delete Route</button>
              </div>
            </div>
          `);

          polyline.on('popupopen', () => {
            const btn = document.getElementById(`del-route-${fromId}-${toId}`);
            if (btn) {
              btn.onclick = () => {
                campusDataService.removeRoute(fromId, toId, true);
                showToast(`Removed route between ${fromId} and ${toId}`);
              };
            }
          });
        });
      });
    }

    // 2. Render Navigation Nodes
    if (showNodesLayer) {
      Object.entries(nodes).forEach(([nodeId, coords]) => {
        const isSelected = connectStartNode === nodeId;
        const degree = (adjacency[nodeId] || []).length;

        const nodeMarker = L.circleMarker([coords.lat, coords.lon], {
          radius: isSelected ? 8 : 5,
          fillColor: isSelected ? '#f59e0b' : degree > 0 ? '#10b981' : '#ef4444',
          color: '#ffffff',
          weight: 1.5,
          opacity: 0.9,
          fillOpacity: 0.85,
        }).addTo(group);

        nodeMarker.bindTooltip(`${nodeId} (${degree})`, {
          direction: 'top',
          offset: [0, -6],
          className: 'admin-node-tooltip',
        });

        nodeMarker.on('click', () => {
          if (mapTool === 'connect_route') {
            if (!connectStartNode) {
              setConnectStartNode(nodeId);
              showToast(`Selected ${nodeId}. Now click target node to connect.`);
            } else if (connectStartNode === nodeId) {
              setConnectStartNode(null);
            } else {
              try {
                campusDataService.addRoute(connectStartNode, nodeId, true);
                showToast(`Connected ${connectStartNode} ⟷ ${nodeId}`);
                setConnectStartNode(null);
              } catch (err) {
                showToast(err.message, 'error');
              }
            }
          } else {
            // Normal inspect
            setEditingNodeId(nodeId);
            setNodeForm({
              id: nodeId,
              lat: coords.lat.toString(),
              lon: coords.lon.toString(),
            });
          }
        });
      });
    }

    // 3. Render Blocks / Buildings Markers
    if (showBlocksLayer) {
      Object.values(locationData).forEach((loc) => {
        if (loc.type !== 'destination') return;
        const coords = nodes[loc.id];
        if (!coords) return;

        const iconHtml = `
          <div class="admin-block-pin">
            <span class="pin-symbol">🏛️</span>
          </div>
        `;

        const blockIcon = L.divIcon({
          className: 'admin-block-div-icon',
          html: iconHtml,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([coords.lat, coords.lon], { icon: blockIcon }).addTo(group);

        marker.bindPopup(`
          <div class="admin-map-popup">
            <span class="popup-tag block-tag">${loc.category.toUpperCase()}</span>
            <h3>${loc.name}</h3>
            <p>ID: <code>${loc.id}</code></p>
            <p>Entrance: <code>${entranceMap[loc.id] || 'Self'}</code></p>
            <div class="popup-actions">
              <button id="edit-block-${loc.id}" class="popup-btn">Edit Block</button>
            </div>
          </div>
        `);

        marker.on('popupopen', () => {
          const btn = document.getElementById(`edit-block-${loc.id}`);
          if (btn) {
            btn.onclick = () => {
              handleOpenEditBlock(loc);
            };
          }
        });
      });
    }
  }, [
    nodes,
    adjacency,
    locationData,
    entranceMap,
    showNodesLayer,
    showRoutesLayer,
    showBlocksLayer,
    mapTool,
    connectStartNode,
    showToast,
  ]);

  // --- BLOCK CRUD HANDLERS ---
  const handleOpenAddBlock = () => {
    setEditingBlock(null);
    setBlockForm({
      id: `Block_${Math.floor(1000 + Math.random() * 9000)}`,
      name: '',
      category: 'block',
      lat: (10.8785 + Math.random() * 0.0015).toFixed(6),
      lon: (77.021 + Math.random() * 0.0015).toFixed(6),
      entranceNode: '',
      opens: 8,
      closes: 18,
      description: '',
      facilities: 'Classrooms, Labs, WiFi',
      departments: 'Engineering, Computer Science',
    });
    setBlockModalOpen(true);
  };

  const handleOpenEditBlock = (block) => {
    setEditingBlock(block);
    const coords = nodes[block.id] || { lat: 10.8785, lon: 77.021 };
    setBlockForm({
      id: block.id,
      name: block.name,
      category: block.category || 'block',
      lat: coords.lat.toString(),
      lon: coords.lon.toString(),
      entranceNode: entranceMap[block.id] || '',
      opens: block.opens !== undefined ? block.opens : 8,
      closes: block.closes !== undefined ? block.closes : 18,
      description: block.description || '',
      facilities: Array.isArray(block.facilities) ? block.facilities.join(', ') : '',
      departments: Array.isArray(block.departments) ? block.departments.join(', ') : '',
    });
    setBlockModalOpen(true);
  };

  const handleSaveBlock = (e) => {
    e.preventDefault();
    try {
      campusDataService.addOrUpdateBlock(blockForm);
      showToast(
        editingBlock ? `Updated block ${blockForm.name}` : `Added new block ${blockForm.name}`
      );
      setBlockModalOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteBlock = (blockId, blockName) => {
    if (window.confirm(`Are you sure you want to remove "${blockName}" (${blockId})?`)) {
      campusDataService.deleteBlock(blockId);
      showToast(`Removed block ${blockName}`);
    }
  };

  // --- ROUTE CRUD HANDLERS ---
  const handleSaveRoute = (e) => {
    e.preventDefault();
    try {
      campusDataService.addRoute(routeForm.from, routeForm.to, routeForm.bidirectional);
      showToast(`Added route: ${routeForm.from} ⟷ ${routeForm.to}`);
      setRouteModalOpen(false);
      setRouteForm({ from: '', to: '', bidirectional: true });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRoute = (from, to) => {
    if (window.confirm(`Delete route between ${from} and ${to}?`)) {
      campusDataService.removeRoute(from, to, true);
      showToast(`Deleted route: ${from} ⟷ ${to}`);
    }
  };

  // --- NODE CRUD HANDLERS ---
  const handleSaveNode = (e) => {
    e.preventDefault();
    try {
      campusDataService.addOrUpdateNode(nodeForm.id, nodeForm.lat, nodeForm.lon);
      showToast(`Saved node: ${nodeForm.id}`);
      setNodeModalOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteNode = (nodeId) => {
    if (window.confirm(`Delete node ${nodeId} and all associated path connections?`)) {
      campusDataService.deleteNode(nodeId);
      showToast(`Deleted node ${nodeId}`);
    }
  };

  const handleRenameRouteNode = (e) => {
    e.preventDefault();
    try {
      campusDataService.renameNode(renameRouteTarget.oldId, renameRouteTarget.newId);
      showToast(`Renamed ${renameRouteTarget.oldId} to ${renameRouteTarget.newId}`);
      setRenameRouteNodeModal(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // --- BACKUP & RESTORE HANDLERS ---
  const handleExportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(campusDataService.exportJSON());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kce-campus-data-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Exported campus configuration JSON');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        campusDataService.importJSON(event.target.result);
        showToast('Successfully imported campus data!');
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleResetFactory = () => {
    if (
      window.confirm(
        'CAUTION: Reset all blocks, routes, and custom edits back to factory original defaults?'
      )
    ) {
      campusDataService.resetToDefaults();
      showToast('Reset to original campus defaults');
    }
  };

  const handleGenerateCode = () => {
    const code = `// Updated KCE Campus Data Export
export const nodes = ${JSON.stringify(campusDataService.getNodes(), null, 2)};

export const adjacency = ${JSON.stringify(campusDataService.getAdjacency(), null, 2)};

export const ENTRANCE_MAP = ${JSON.stringify(campusDataService.getEntranceMap(), null, 2)};
`;
    setGeneratedCode(code);
  };

  // --- FILTERED DATA LISTS ---
  const filteredBlocks = useMemo(() => {
    const term = blockSearch.toLowerCase();
    return Object.values(locationData).filter((loc) => {
      if (loc.type !== 'destination') return false;
      const matchesCategory =
        blockCategoryFilter === 'all' || loc.category === blockCategoryFilter;
      const matchesSearch =
        loc.name.toLowerCase().includes(term) ||
        loc.id.toLowerCase().includes(term) ||
        (loc.description && loc.description.toLowerCase().includes(term));
      return matchesCategory && matchesSearch;
    });
  }, [locationData, blockSearch, blockCategoryFilter]);

  const allRoutePairs = useMemo(() => {
    const pairs = [];
    const seen = new Set();
    const term = routeSearch.toLowerCase();

    Object.keys(adjacency).forEach((from) => {
      (adjacency[from] || []).forEach((to) => {
        const key = [from, to].sort().join('---');
        if (seen.has(key)) return;
        seen.add(key);

        const fromNode = nodes[from];
        const toNode = nodes[to];
        const distance =
          fromNode && toNode
            ? calculateDistanceMeters(fromNode.lat, fromNode.lon, toNode.lat, toNode.lon)
            : 0;

        if (!term || from.toLowerCase().includes(term) || to.toLowerCase().includes(term)) {
          pairs.push({ from, to, distance });
        }
      });
    });

    return pairs.sort((a, b) => a.from.localeCompare(b.from));
  }, [adjacency, nodes, routeSearch]);

  const filteredNodes = useMemo(() => {
    const term = nodeSearch.toLowerCase();
    return Object.entries(nodes)
      .filter(([id]) => !term || id.toLowerCase().includes(term))
      .map(([id, coords]) => ({
        id,
        lat: coords.lat,
        lon: coords.lon,
        degree: (adjacency[id] || []).length,
        isEntrance: Object.values(entranceMap).includes(id),
      }))
      .sort((a, b) => a.id.localeCompare(b.id));
  }, [nodes, adjacency, entranceMap, nodeSearch]);

  const nodeOptions = useMemo(() => Object.keys(nodes).sort(), [nodes]);

  return (
    <div className="admin-portal-root">
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`admin-toast ${toast.type}`}>
          {toast.type === 'success' ? <FaCheckCircle /> : <FaExclamationTriangle />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="admin-header">
        <div className="header-brand">
          <button className="back-to-app-btn" onClick={() => navigate('/home')} title="Return to Map">
            <FaArrowLeft />
            <span>Campus</span>
          </button>
          <div className="brand-badge">
            <FaShieldAlt className="shield-icon" />
            <div className="brand-text">
              <h2>KCE Admin Studio</h2>
              <span className="brand-sub">CAMPUS MAP & ROUTING ENGINE</span>
            </div>
          </div>
        </div>

        {/* METRIC CHIPS */}
        <div className="header-metrics">
          <div className="metric-chip">
            <span className="metric-dot green"></span>
            <span className="metric-val">{audit.totalBuildings}</span>
            <span className="metric-lbl">Blocks</span>
          </div>
          <div className="metric-chip">
            <span className="metric-dot cyan"></span>
            <span className="metric-val">{audit.totalEdges}</span>
            <span className="metric-lbl">Routes</span>
          </div>
          <div className="metric-chip">
            <span className="metric-dot amber"></span>
            <span className="metric-val">{audit.totalNodes}</span>
            <span className="metric-lbl">Nodes</span>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="header-actions">
          <button className="hdr-btn primary" onClick={handleOpenAddBlock}>
            <FaPlus /> <span>New Block</span>
          </button>
          <button className="hdr-btn secondary" onClick={() => setRouteModalOpen(true)}>
            <FaRoute /> <span>New Route</span>
          </button>
          <button className="hdr-btn outline" onClick={handleExportJSON} title="Export JSON">
            <FaDownload />
          </button>
        </div>
      </header>

      {/* NAVIGATION TABS */}
      <nav className="admin-nav-tabs">
        <button
          className={`tab-btn ${activeTab === 'studio' ? 'active' : ''}`}
          onClick={() => setActiveTab('studio')}
        >
          <FaMap /> <span>Visual Studio</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'blocks' ? 'active' : ''}`}
          onClick={() => setActiveTab('blocks')}
        >
          <FaBuilding /> <span>Blocks & Buildings ({audit.totalBuildings})</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'routes' ? 'active' : ''}`}
          onClick={() => setActiveTab('routes')}
        >
          <FaRoute /> <span>Route Network ({audit.totalEdges})</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'nodes' ? 'active' : ''}`}
          onClick={() => setActiveTab('nodes')}
        >
          <FaNetworkWired /> <span>Node Registry ({audit.totalNodes})</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'backup' ? 'active' : ''}`}
          onClick={() => setActiveTab('backup')}
        >
          <FaCode /> <span>Backup & Code</span>
        </button>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="admin-workspace">
        {/* ================= TAB 1: VISUAL STUDIO ================= */}
        {activeTab === 'studio' && (
          <div className="studio-container">
            {/* STUDIO TOOLBAR */}
            <div className="studio-hud-bar">
              <div className="tool-group">
                <span className="hud-label">MODE:</span>
                <button
                  className={`hud-tool-btn ${mapTool === 'inspect' ? 'active' : ''}`}
                  onClick={() => {
                    setMapTool('inspect');
                    setConnectStartNode(null);
                  }}
                  title="Select / Inspect elements"
                >
                  <FaCrosshairs /> <span>Inspect</span>
                </button>
                <button
                  className={`hud-tool-btn ${mapTool === 'add_block' ? 'active' : ''}`}
                  onClick={() => {
                    setMapTool('add_block');
                    setConnectStartNode(null);
                  }}
                  title="Click anywhere on the map to place a new building"
                >
                  <FaBuilding /> <span>Click to Add Block</span>
                </button>
                <button
                  className={`hud-tool-btn ${mapTool === 'add_node' ? 'active' : ''}`}
                  onClick={() => {
                    setMapTool('add_node');
                    setConnectStartNode(null);
                  }}
                  title="Click on map to drop a navigation node"
                >
                  <FaMapMarkerAlt /> <span>Click to Add Node</span>
                </button>
                <button
                  className={`hud-tool-btn ${mapTool === 'connect_route' ? 'active' : ''}`}
                  onClick={() => setMapTool('connect_route')}
                  title="Click first node, then click second node to connect a walking route"
                >
                  <FaRoute /> <span>Connect Route</span>
                </button>
              </div>

              <div className="tool-group layers">
                <span className="hud-label">LAYERS:</span>
                <label className="layer-checkbox">
                  <input
                    type="checkbox"
                    checked={showBlocksLayer}
                    onChange={(e) => setShowBlocksLayer(e.target.checked)}
                  />
                  <span>Blocks</span>
                </label>
                <label className="layer-checkbox">
                  <input
                    type="checkbox"
                    checked={showRoutesLayer}
                    onChange={(e) => setShowRoutesLayer(e.target.checked)}
                  />
                  <span>Routes</span>
                </label>
                <label className="layer-checkbox">
                  <input
                    type="checkbox"
                    checked={showNodesLayer}
                    onChange={(e) => setShowNodesLayer(e.target.checked)}
                  />
                  <span>Nodes</span>
                </label>
              </div>

              {mapCursorCoords && (
                <div className="coords-readout">
                  <span>GPS:</span> {mapCursorCoords.lat}, {mapCursorCoords.lon}
                </div>
              )}
            </div>

            {/* MAP CANVAS */}
            <div className="studio-map-canvas" ref={mapContainerRef}></div>

            {/* STATUS FOOTER / HINT */}
            <div className="studio-footer-hint">
              {mapTool === 'add_block' && (
                <p className="hint-text info">
                  📍 <strong>Add Block Mode Active:</strong> Click anywhere on the campus map to place a new building.
                </p>
              )}
              {mapTool === 'add_node' && (
                <p className="hint-text info">
                  📍 <strong>Add Node Mode Active:</strong> Click anywhere on a road or path to create a junction node.
                </p>
              )}
              {mapTool === 'connect_route' && (
                <p className="hint-text warning">
                  ⚡ <strong>Connect Route Mode:</strong>{' '}
                  {connectStartNode
                    ? `Selected start node [${connectStartNode}]. Now click target node to create path!`
                    : 'Click any node to select the starting point.'}
                </p>
              )}
              {mapTool === 'inspect' && (
                <p className="hint-text">
                  💡 Click any building marker, route line, or node circle on the map to inspect, edit, or delete.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: BLOCKS & BUILDINGS ================= */}
        {activeTab === 'blocks' && (
          <div className="module-container">
            {/* FILTER BAR */}
            <div className="module-filter-bar">
              <div className="search-box">
                <FaSearch className="icon" />
                <input
                  type="text"
                  placeholder="Search blocks by name, ID, or description..."
                  value={blockSearch}
                  onChange={(e) => setBlockSearch(e.target.value)}
                />
                {blockSearch && (
                  <button className="clear-btn" onClick={() => setBlockSearch('')}>
                    <FaTimes />
                  </button>
                )}
              </div>

              <div className="category-pills">
                {['all', 'block', 'lab', 'hall', 'food', 'sport', 'hostel', 'other'].map(
                  (cat) => (
                    <button
                      key={cat}
                      className={`pill ${blockCategoryFilter === cat ? 'active' : ''}`}
                      onClick={() => setBlockCategoryFilter(cat)}
                    >
                      {cat.toUpperCase()}
                    </button>
                  )
                )}
              </div>

              <button className="action-btn primary" onClick={handleOpenAddBlock}>
                <FaPlus /> <span>Add Block</span>
              </button>
            </div>

            {/* BLOCKS GRID */}
            <div className="blocks-grid">
              {filteredBlocks.map((block) => {
                const coords = nodes[block.id] || { lat: 0, lon: 0 };
                const ent = entranceMap[block.id];

                return (
                  <div key={block.id} className="block-card">
                    <div className="block-card-header">
                      <div className="block-badge">{block.category}</div>
                      <span className="block-id-tag">{block.id}</span>
                    </div>

                    <h3 className="block-title">{block.name}</h3>

                    <p className="block-desc">
                      {block.description || 'Campus academic block or facility.'}
                    </p>

                    <div className="block-meta-row">
                      <div className="meta-item">
                        <FaClock className="icon" />
                        <span>
                          {block.opens ?? 8}:00 - {block.closes ?? 18}:00
                        </span>
                      </div>
                      <div className="meta-item">
                        <FaMapMarkerAlt className="icon" />
                        <span>Entrance: {ent || 'Self'}</span>
                      </div>
                    </div>

                    <div className="coords-display">
                      <span>Lat: {Number(coords.lat).toFixed(5)}</span>
                      <span>Lon: {Number(coords.lon).toFixed(5)}</span>
                    </div>

                    {block.facilities && block.facilities.length > 0 && (
                      <div className="facilities-chips">
                        {block.facilities.slice(0, 3).map((f, i) => (
                          <span key={i} className="f-chip">
                            {f}
                          </span>
                        ))}
                        {block.facilities.length > 3 && (
                          <span className="f-chip more">+{block.facilities.length - 3}</span>
                        )}
                      </div>
                    )}

                    <div className="block-card-actions">
                      <button
                        className="btn-card edit"
                        onClick={() => handleOpenEditBlock(block)}
                        title="Edit Block & Rename"
                      >
                        <FaEdit /> <span>Edit / Rename</span>
                      </button>
                      <button
                        className="btn-card locate"
                        onClick={() => {
                          setActiveTab('studio');
                          setTimeout(() => {
                            mapInstanceRef.current?.setView([coords.lat, coords.lon], 19);
                          }, 300);
                        }}
                        title="View on Map"
                      >
                        <FaCrosshairs /> <span>Locate</span>
                      </button>
                      <button
                        className="btn-card delete"
                        onClick={() => handleDeleteBlock(block.id, block.name)}
                        title="Delete Block"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredBlocks.length === 0 && (
              <div className="empty-state">
                <FaBuilding className="empty-icon" />
                <p>No campus blocks found matching your criteria.</p>
                <button className="action-btn primary" onClick={handleOpenAddBlock}>
                  Add Your First Block
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: ROUTES & PATHWAY STUDIO ================= */}
        {activeTab === 'routes' && (
          <div className="module-container">
            {/* ROUTE HEADER & ACTIONS */}
            <div className="module-filter-bar">
              <div className="search-box">
                <FaSearch className="icon" />
                <input
                  type="text"
                  placeholder="Filter routes by node ID (e.g. EX1, A1, BBlock)..."
                  value={routeSearch}
                  onChange={(e) => setRouteSearch(e.target.value)}
                />
              </div>

              <button className="action-btn primary" onClick={() => setRouteModalOpen(true)}>
                <FaPlus /> <span>Connect New Route</span>
              </button>
            </div>

            {/* ROUTE TABLE */}
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>From Node</th>
                    <th>Direction</th>
                    <th>To Node</th>
                    <th>Distance</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allRoutePairs.map((r, idx) => (
                    <tr key={`${r.from}-${r.to}-${idx}`}>
                      <td>
                        <span className="node-badge">{r.from}</span>
                      </td>
                      <td className="center-cell">⟷ (Two-Way)</td>
                      <td>
                        <span className="node-badge">{r.to}</span>
                      </td>
                      <td>
                        <span className="distance-tag">{r.distance} meters</span>
                      </td>
                      <td>
                        <span className="status-badge active">Walkable Pathway</span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn-tbl delete"
                            onClick={() => handleDeleteRoute(r.from, r.to)}
                            title="Disconnect this route"
                          >
                            <FaTrash /> <span>Disconnect</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {allRoutePairs.length === 0 && (
                <div className="empty-state">
                  <FaRoute className="empty-icon" />
                  <p>No routes found matching your search.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 4: NODE REGISTRY ================= */}
        {activeTab === 'nodes' && (
          <div className="module-container">
            <div className="module-filter-bar">
              <div className="search-box">
                <FaSearch className="icon" />
                <input
                  type="text"
                  placeholder="Search coordinate nodes..."
                  value={nodeSearch}
                  onChange={(e) => setNodeSearch(e.target.value)}
                />
              </div>

              <button
                className="action-btn primary"
                onClick={() => {
                  setEditingNodeId(null);
                  setNodeForm({
                    id: `N_${Math.floor(100 + Math.random() * 900)}`,
                    lat: '10.878500',
                    lon: '77.021000',
                  });
                  setNodeModalOpen(true);
                }}
              >
                <FaPlus /> <span>Add Node</span>
              </button>
            </div>

            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Node ID</th>
                    <th>Latitude</th>
                    <th>Longitude</th>
                    <th>Connections</th>
                    <th>Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNodes.map((n) => (
                    <tr key={n.id}>
                      <td>
                        <span className="node-badge bold">{n.id}</span>
                      </td>
                      <td className="mono">{Number(n.lat).toFixed(6)}</td>
                      <td className="mono">{Number(n.lon).toFixed(6)}</td>
                      <td>
                        <span className={`degree-pill ${n.degree === 0 ? 'zero' : ''}`}>
                          {n.degree} connections
                        </span>
                      </td>
                      <td>
                        {n.isEntrance ? (
                          <span className="type-badge entrance">Building Entrance</span>
                        ) : (
                          <span className="type-badge walkway">Walkway Junction</span>
                        )}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn-tbl edit"
                            onClick={() => {
                              setRenameRouteTarget({ oldId: n.id, newId: n.id });
                              setRenameRouteNodeModal(true);
                            }}
                            title="Rename Node ID across all paths"
                          >
                            <FaEdit /> <span>Rename</span>
                          </button>
                          <button
                            className="btn-tbl delete"
                            onClick={() => handleDeleteNode(n.id)}
                            title="Delete Node"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 5: BACKUP & CODE ================= */}
        {activeTab === 'backup' && (
          <div className="module-container">
            <div className="backup-card-grid">
              <div className="backup-panel">
                <h3>💾 Export & Backup Data</h3>
                <p>
                  Download the current state of campus buildings, navigation nodes, and walkway routes as a JSON file.
                </p>
                <button className="action-btn primary" onClick={handleExportJSON}>
                  <FaDownload /> <span>Export JSON Config</span>
                </button>
              </div>

              <div className="backup-panel">
                <h3>📥 Import Data</h3>
                <p>
                  Restore or import a previously exported campus configuration file.
                </p>
                <label className="action-btn secondary upload-btn">
                  <FaUpload /> <span>Import JSON File</span>
                  <input type="file" accept=".json" onChange={handleImportFile} style={{ display: 'none' }} />
                </label>
              </div>

              <div className="backup-panel danger">
                <h3>↺ Factory Reset</h3>
                <p>
                  Wipe all custom-added blocks and routes from this browser and restore original college baseline data.
                </p>
                <button className="action-btn danger" onClick={handleResetFactory}>
                  <FaUndo /> <span>Reset to Defaults</span>
                </button>
              </div>
            </div>

            <div className="code-export-section">
              <div className="code-header">
                <h3>💻 Source Code Generator</h3>
                <div className="code-actions">
                  <button className="action-btn outline" onClick={handleGenerateCode}>
                    <FaCode /> <span>Generate JavaScript Code</span>
                  </button>
                  {generatedCode && (
                    <button
                      className="action-btn copy"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCode);
                        setCodeCopied(true);
                        showToast('Copied JavaScript code to clipboard!');
                        setTimeout(() => setCodeCopied(false), 2000);
                      }}
                    >
                      <FaCopy /> <span>{codeCopied ? 'Copied!' : 'Copy Code'}</span>
                    </button>
                  )}
                </div>
              </div>
              <p className="code-desc">
                If you ever want to permanently bake your new blocks and routes into <code>src/data.js</code>, copy the generated code below:
              </p>
              <textarea
                className="code-preview"
                rows={12}
                readOnly
                value={
                  generatedCode ||
                  '// Click "Generate JavaScript Code" to inspect formatted code for src/data.js'
                }
              />
            </div>
          </div>
        )}
      </main>

      {/* ================= MODAL: ADD / EDIT BLOCK ================= */}
      {blockModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="modal-header">
              <h3>{editingBlock ? '✏️ Edit / Rename Block' : '🏛️ Add New Campus Block'}</h3>
              <button className="close-btn" onClick={() => setBlockModalOpen(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveBlock} className="admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Block Unique ID</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingBlock}
                    value={blockForm.id}
                    onChange={(e) => setBlockForm({ ...blockForm, id: e.target.value })}
                    placeholder="e.g. MechanicalBlock"
                  />
                </div>
                <div className="form-group">
                  <label>Display Name</label>
                  <input
                    type="text"
                    required
                    value={blockForm.name}
                    onChange={(e) => setBlockForm({ ...blockForm, name: e.target.value })}
                    placeholder="e.g. Mechanical Engineering Block"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={blockForm.category}
                    onChange={(e) => setBlockForm({ ...blockForm, category: e.target.value })}
                  >
                    <option value="block">Academic Block</option>
                    <option value="lab">Computer / Tech Lab</option>
                    <option value="hall">Auditorium / Seminar Hall</option>
                    <option value="food">Food & Canteen</option>
                    <option value="sport">Sports & Grounds</option>
                    <option value="hostel">Hostel & Residential</option>
                    <option value="office">Administration & Office</option>
                    <option value="other">Other Campus Facility</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Entrance Walkway Node</label>
                  <select
                    value={blockForm.entranceNode}
                    onChange={(e) => setBlockForm({ ...blockForm, entranceNode: e.target.value })}
                  >
                    <option value="">-- Auto (Direct / Self) --</option>
                    {nodeOptions.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Latitude (GPS)</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={blockForm.lat}
                    onChange={(e) => setBlockForm({ ...blockForm, lat: e.target.value })}
                    placeholder="e.g. 10.878500"
                  />
                </div>
                <div className="form-group">
                  <label>Longitude (GPS)</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={blockForm.lon}
                    onChange={(e) => setBlockForm({ ...blockForm, lon: e.target.value })}
                    placeholder="e.g. 77.021000"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Opens At (Hour: 0-23)</label>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={blockForm.opens}
                    onChange={(e) => setBlockForm({ ...blockForm, opens: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Closes At (Hour: 0-23)</label>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={blockForm.closes}
                    onChange={(e) => setBlockForm({ ...blockForm, closes: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows={2}
                  value={blockForm.description}
                  onChange={(e) => setBlockForm({ ...blockForm, description: e.target.value })}
                  placeholder="Key departments, features or details..."
                />
              </div>

              <div className="form-group">
                <label>Facilities (Comma separated)</label>
                <input
                  type="text"
                  value={blockForm.facilities}
                  onChange={(e) => setBlockForm({ ...blockForm, facilities: e.target.value })}
                  placeholder="e.g. Classrooms, CAD Lab, Seminar Hall, WiFi"
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="action-btn outline"
                  onClick={() => setBlockModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="action-btn primary">
                  {editingBlock ? 'Save Changes' : 'Create Block'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CONNECT ROUTE ================= */}
      {routeModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal small">
            <div className="modal-header">
              <h3>⚡ Connect New Route</h3>
              <button className="close-btn" onClick={() => setRouteModalOpen(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveRoute} className="admin-form">
              <div className="form-group">
                <label>From Node</label>
                <select
                  required
                  value={routeForm.from}
                  onChange={(e) => setRouteForm({ ...routeForm, from: e.target.value })}
                >
                  <option value="">-- Select Starting Node --</option>
                  {nodeOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>To Node</label>
                <select
                  required
                  value={routeForm.to}
                  onChange={(e) => setRouteForm({ ...routeForm, to: e.target.value })}
                >
                  <option value="">-- Select Destination Node --</option>
                  {nodeOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={routeForm.bidirectional}
                    onChange={(e) =>
                      setRouteForm({ ...routeForm, bidirectional: e.target.checked })
                    }
                  />
                  <span>Two-Way Walkway (Pedestrians can walk in both directions)</span>
                </label>
              </div>

              {routeForm.from && routeForm.to && nodes[routeForm.from] && nodes[routeForm.to] && (
                <div className="distance-preview">
                  Calculated Distance:{' '}
                  <strong>
                    {calculateDistanceMeters(
                      nodes[routeForm.from].lat,
                      nodes[routeForm.from].lon,
                      nodes[routeForm.to].lat,
                      nodes[routeForm.to].lon
                    )}{' '}
                    meters
                  </strong>
                </div>
              )}

              <div className="modal-footer">
                <button
                  type="button"
                  className="action-btn outline"
                  onClick={() => setRouteModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="action-btn primary">
                  Add Connection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT NODE ================= */}
      {nodeModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal small">
            <div className="modal-header">
              <h3>📍 {editingNodeId ? 'Edit Node Coordinates' : 'Add Navigation Node'}</h3>
              <button className="close-btn" onClick={() => setNodeModalOpen(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveNode} className="admin-form">
              <div className="form-group">
                <label>Node ID</label>
                <input
                  type="text"
                  required
                  disabled={!!editingNodeId}
                  value={nodeForm.id}
                  onChange={(e) => setNodeForm({ ...nodeForm, id: e.target.value })}
                  placeholder="e.g. N101 or NorthGate"
                />
              </div>

              <div className="form-group">
                <label>Latitude (GPS)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={nodeForm.lat}
                  onChange={(e) => setNodeForm({ ...nodeForm, lat: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Longitude (GPS)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={nodeForm.lon}
                  onChange={(e) => setNodeForm({ ...nodeForm, lon: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="action-btn outline"
                  onClick={() => setNodeModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="action-btn primary">
                  Save Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: RENAME NODE ================= */}
      {renameRouteNodeModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal small">
            <div className="modal-header">
              <h3>✏️ Rename Node ID Across All Routes</h3>
              <button className="close-btn" onClick={() => setRenameRouteNodeModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleRenameRouteNode} className="admin-form">
              <div className="form-group">
                <label>Current Node ID</label>
                <input type="text" disabled value={renameRouteTarget.oldId} />
              </div>

              <div className="form-group">
                <label>New Node ID</label>
                <input
                  type="text"
                  required
                  value={renameRouteTarget.newId}
                  onChange={(e) =>
                    setRenameRouteTarget({ ...renameRouteTarget, newId: e.target.value })
                  }
                  placeholder="Enter new node identifier"
                />
              </div>

              <p className="hint-text info">
                This will automatically update all connected routes and entrance mappings to use the new name.
              </p>

              <div className="modal-footer">
                <button
                  type="button"
                  className="action-btn outline"
                  onClick={() => setRenameRouteNodeModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="action-btn primary">
                  Rename
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
