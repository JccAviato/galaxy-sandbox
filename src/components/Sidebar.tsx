import React, { useState } from 'react';
import { Galaxy, Planet, Star, cloneVec3 } from '../simulation/types';

type Section = 'galaxies' | 'stars' | 'planets';

interface SidebarProps {
  galaxies: Galaxy[];
  stars: Star[];
  planets: Planet[];
  selectedType: 'galaxy' | 'star' | 'planet' | null;
  selectedId: string | null;
  onSelect: (type: 'galaxy' | 'star' | 'planet', id: string) => void;
  onUpdateGalaxy: (galaxy: Galaxy) => void;
  onUpdateStar: (star: Star) => void;
  onUpdatePlanet: (planet: Planet) => void;
  onAddGalaxy: () => void;
  onAddStar: () => void;
  onAddPlanet: () => void;
  onDeleteSelected: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  galaxies,
  stars,
  planets,
  selectedType,
  selectedId,
  onSelect,
  onUpdateGalaxy,
  onUpdateStar,
  onUpdatePlanet,
  onAddGalaxy,
  onAddStar,
  onAddPlanet,
  onDeleteSelected
}) => {
  const [activeSection, setActiveSection] = useState<Section>('galaxies');

  const selectedGalaxy =
    selectedType === 'galaxy'
      ? galaxies.find((g) => g.id === selectedId) || null
      : null;
  const selectedStar =
    selectedType === 'star'
      ? stars.find((s) => s.id === selectedId) || null
      : null;
  const selectedPlanet =
    selectedType === 'planet'
      ? planets.find((p) => p.id === selectedId) || null
      : null;

  const hasGalaxies = galaxies.length > 0;
  const hasStars = stars.length > 0;

  const renderGalaxyForm = (galaxy: Galaxy) => {
    return (
      <div className="sidebar-form">
        <h3>Galaxy Properties</h3>
        <label>
          Name
          <input
            type="text"
            value={galaxy.name}
            onChange={(e) =>
              onUpdateGalaxy({ ...galaxy, name: e.target.value })
            }
          />
        </label>
        <label>
          Color
          <input
            type="color"
            value={galaxy.color}
            onChange={(e) =>
              onUpdateGalaxy({ ...galaxy, color: e.target.value })
            }
          />
        </label>
        <fieldset>
          <legend>Position</legend>
          <div className="vec3-inputs">
            <label>
              X
              <input
                type="number"
                value={galaxy.position.x}
                onChange={(e) =>
                  onUpdateGalaxy({
                    ...galaxy,
                    position: {
                      ...galaxy.position,
                      x: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              Y
              <input
                type="number"
                value={galaxy.position.y}
                onChange={(e) =>
                  onUpdateGalaxy({
                    ...galaxy,
                    position: {
                      ...galaxy.position,
                      y: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              Z
              <input
                type="number"
                value={galaxy.position.z}
                onChange={(e) =>
                  onUpdateGalaxy({
                    ...galaxy,
                    position: {
                      ...galaxy.position,
                      z: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
          </div>
        </fieldset>
      </div>
    );
  };

  const renderStarForm = (star: Star) => {
    return (
      <div className="sidebar-form">
        <h3>Star Properties</h3>
        <label>
          Name
          <input
            type="text"
            value={star.name}
            onChange={(e) =>
              onUpdateStar({ ...star, name: e.target.value })
            }
          />
        </label>
        <label>
          Mass
          <input
            type="number"
            step={0.1}
            value={star.mass}
            onChange={(e) =>
              onUpdateStar({ ...star, mass: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Radius
          <input
            type="number"
            step={0.1}
            value={star.radius}
            onChange={(e) =>
              onUpdateStar({ ...star, radius: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Color
          <input
            type="color"
            value={star.color}
            onChange={(e) =>
              onUpdateStar({ ...star, color: e.target.value })
            }
          />
        </label>
        <fieldset>
          <legend>Position</legend>
          <div className="vec3-inputs">
            <label>
              X
              <input
                type="number"
                value={star.position.x}
                onChange={(e) =>
                  onUpdateStar({
                    ...star,
                    position: {
                      ...star.position,
                      x: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              Y
              <input
                type="number"
                value={star.position.y}
                onChange={(e) =>
                  onUpdateStar({
                    ...star,
                    position: {
                      ...star.position,
                      y: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              Z
              <input
                type="number"
                value={star.position.z}
                onChange={(e) =>
                  onUpdateStar({
                    ...star,
                    position: {
                      ...star.position,
                      z: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Velocity</legend>
          <div className="vec3-inputs">
            <label>
              VX
              <input
                type="number"
                value={star.velocity.x}
                onChange={(e) =>
                  onUpdateStar({
                    ...star,
                    velocity: {
                      ...cloneVec3(star.velocity),
                      x: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              VY
              <input
                type="number"
                value={star.velocity.y}
                onChange={(e) =>
                  onUpdateStar({
                    ...star,
                    velocity: {
                      ...cloneVec3(star.velocity),
                      y: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              VZ
              <input
                type="number"
                value={star.velocity.z}
                onChange={(e) =>
                  onUpdateStar({
                    ...star,
                    velocity: {
                      ...cloneVec3(star.velocity),
                      z: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
          </div>
        </fieldset>
      </div>
    );
  };

  const renderPlanetForm = (planet: Planet) => {
    return (
      <div className="sidebar-form">
        <h3>Planet Properties</h3>
        <label>
          Name
          <input
            type="text"
            value={planet.name}
            onChange={(e) =>
              onUpdatePlanet({ ...planet, name: e.target.value })
            }
          />
        </label>
        <label>
          Mass
          <input
            type="number"
            step={0.1}
            value={planet.mass}
            onChange={(e) =>
              onUpdatePlanet({ ...planet, mass: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Radius
          <input
            type="number"
            step={0.1}
            value={planet.radius}
            onChange={(e) =>
              onUpdatePlanet({ ...planet, radius: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Color
          <input
            type="color"
            value={planet.color}
            onChange={(e) =>
              onUpdatePlanet({ ...planet, color: e.target.value })
            }
          />
        </label>
        <fieldset>
          <legend>Position</legend>
          <div className="vec3-inputs">
            <label>
              X
              <input
                type="number"
                value={planet.position.x}
                onChange={(e) =>
                  onUpdatePlanet({
                    ...planet,
                    position: {
                      ...planet.position,
                      x: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              Y
              <input
                type="number"
                value={planet.position.y}
                onChange={(e) =>
                  onUpdatePlanet({
                    ...planet,
                    position: {
                      ...planet.position,
                      y: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              Z
              <input
                type="number"
                value={planet.position.z}
                onChange={(e) =>
                  onUpdatePlanet({
                    ...planet,
                    position: {
                      ...planet.position,
                      z: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Velocity</legend>
          <div className="vec3-inputs">
            <label>
              VX
              <input
                type="number"
                value={planet.velocity.x}
                onChange={(e) =>
                  onUpdatePlanet({
                    ...planet,
                    velocity: {
                      ...cloneVec3(planet.velocity),
                      x: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              VY
              <input
                type="number"
                value={planet.velocity.y}
                onChange={(e) =>
                  onUpdatePlanet({
                    ...planet,
                    velocity: {
                      ...cloneVec3(planet.velocity),
                      y: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              VZ
              <input
                type="number"
                value={planet.velocity.z}
                onChange={(e) =>
                  onUpdatePlanet({
                    ...planet,
                    velocity: {
                      ...cloneVec3(planet.velocity),
                      z: Number(e.target.value)
                    }
                  })
                }
              />
            </label>
          </div>
        </fieldset>
      </div>
    );
  };

  const renderSelectedForm = () => {
    if (selectedType === 'galaxy' && selectedGalaxy) {
      return renderGalaxyForm(selectedGalaxy);
    }
    if (selectedType === 'star' && selectedStar) {
      return renderStarForm(selectedStar);
    }
    if (selectedType === 'planet' && selectedPlanet) {
      return renderPlanetForm(selectedPlanet);
    }
    return <p className="sidebar-placeholder">Select an object to edit.</p>;
  };

  return (
    <div className="sidebar">
      <h2>Galaxy Sandbox</h2>

      <div className="sidebar-tabs">
        <button
          className={activeSection === 'galaxies' ? 'active' : ''}
          onClick={() => setActiveSection('galaxies')}
        >
          Galaxies
        </button>
        <button
          className={activeSection === 'stars' ? 'active' : ''}
          onClick={() => setActiveSection('stars')}
        >
          Stars
        </button>
        <button
          className={activeSection === 'planets' ? 'active' : ''}
          onClick={() => setActiveSection('planets')}
        >
          Planets
        </button>
      </div>

      <div className="sidebar-lists">
        {activeSection === 'galaxies' && (
          <div>
            {galaxies.map((g) => (
              <div
                key={g.id}
                className={
                  selectedType === 'galaxy' && selectedId === g.id
                    ? 'sidebar-item selected'
                    : 'sidebar-item'
                }
                onClick={() => onSelect('galaxy', g.id)}
              >
                {g.name}
              </div>
            ))}
            {galaxies.length === 0 && (
              <p className="sidebar-placeholder">No galaxies yet.</p>
            )}
          </div>
        )}

        {activeSection === 'stars' && (
          <div>
            {stars.map((s) => (
              <div
                key={s.id}
                className={
                  selectedType === 'star' && selectedId === s.id
                    ? 'sidebar-item selected'
                    : 'sidebar-item'
                }
                onClick={() => onSelect('star', s.id)}
              >
                {s.name}
              </div>
            ))}
            {stars.length === 0 && (
              <p className="sidebar-placeholder">No stars yet.</p>
            )}
          </div>
        )}

        {activeSection === 'planets' && (
          <div>
            {planets.map((p) => (
              <div
                key={p.id}
                className={
                  selectedType === 'planet' && selectedId === p.id
                    ? 'sidebar-item selected'
                    : 'sidebar-item'
                }
                onClick={() => onSelect('planet', p.id)}
              >
                {p.name}
              </div>
            ))}
            {planets.length === 0 && (
              <p className="sidebar-placeholder">No planets yet.</p>
            )}
          </div>
        )}
      </div>

      <div className="sidebar-buttons">
        <button onClick={onAddGalaxy}>Add Galaxy</button>
        <button onClick={onAddStar} disabled={!hasGalaxies}>
          Add Star
        </button>
        <button onClick={onAddPlanet} disabled={!hasStars}>
          Add Planet
        </button>
        <button
          onClick={onDeleteSelected}
          disabled={selectedType === null || selectedId === null}
        >
          Delete Selected
        </button>
      </div>

      <div className="sidebar-divider" />

      <div className="sidebar-details">{renderSelectedForm()}</div>
    </div>
  );
};

export default Sidebar;

