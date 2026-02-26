import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [equipements, setEquipements] = useState([]);

  /* ===========================
     STATES
  =========================== */
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [editData, setEditData] = useState({
    num_aventaire: "",
    nom: [], // multi-select
    collaborateur: "",
    emplacement: "",
    etat: "",
    date_created: "", // preserve date
  });

  const [newData, setNewData] = useState({
    num_aventaire: "",
    nom: [], // multi-select
    collaborateur: "",
    emplacement: "",
    etat: "",
  });

  const [errors, setErrors] = useState({}); // <-- validation errors

  const [openDropdownAdd, setOpenDropdownAdd] = useState(null); // name or etat
  const [openDropdownEdit, setOpenDropdownEdit] = useState(null); // name or etat

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const nameList = ["Bureau", "Laptop", "Clavier", "Souris"];
  const etatList = ["Neuf", "Operationel"];

  /* ===========================
     FETCH DATA
  =========================== */
  const fetchEquipements = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/equipement");
      // sort descending by ID so newest is on top
      setEquipements(res.data.sort((a, b) => b.ID - a.ID));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchEquipements();
  }, []);

  /* ===========================
     DELETE
  =========================== */
  const handleDelete = async () => {
    try {
      await axios.delete(
        `http://localhost:5000/api/equipement/delete/${selectedId}`
      );
      setEquipements((prev) =>
        prev.filter((item) => item.ID !== selectedId)
      );
      setShowConfirm(false);
      setSelectedId(null);
    } catch (error) {
      console.error(error);
    }
  };

  /* ===========================
     EDIT
  =========================== */
  const handleEditClick = (item) => {
    setEditId(item.ID);
    setEditData({
      num_aventaire: item.num_aventaire,
      nom: Array.isArray(item.nom)
        ? item.nom
        : item.nom
        ? item.nom.split(", ")
        : [],
      collaborateur: item.collaborateur,
      emplacement: item.emplacement,
      etat: item.etat,
      date_created: item.date_created || "", // preserve date
    });
    setShowModal(true);
    setErrors({});
  };

  const handleUpdate = async () => {
    const validationErrors = validateForm(editData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/equipement/${editId}`,
        {
          ...editData,
          nom: editData.nom.join(", "),
          date_created: editData.date_created, // keep original date
        }
      );
      setShowModal(false);
      setErrors({});
      fetchEquipements(); // refresh table
    } catch (error) {
      console.error(error);
    }
  };

  /* ===========================
     VALIDATION
  =========================== */
  const validateForm = (data) => {
    const newErrors = {};
    if (!data.num_aventaire) newErrors.num_aventaire = "Please enter N° Aventaire";
    if (!data.nom || data.nom.length === 0) newErrors.nom = "Please select at least one Name";
    if (!data.collaborateur) newErrors.collaborateur = "Please enter Collaborateur";
    if (!data.emplacement) newErrors.emplacement = "Please enter Emplacement";
    if (!data.etat) newErrors.etat = "Please select Etat";
    return newErrors;
  };

  /* ===========================
     ADD
  =========================== */
  const handleAdd = async () => {
    const validationErrors = validateForm(newData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return; // stop saving
    }

    try {
      const now = new Date();
      const date = now.toISOString().split("T")[0];
      const hours = now.getHours().toString().padStart(2, "0");
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const dateTime = `${date} ${hours}:${minutes}`;

      const res = await axios.post(
        "http://localhost:5000/api/equipement",
        {
          ...newData,
          nom: newData.nom.join(", "),
          date_created: dateTime,
        }
      );

      const newRow = { ...res.data, date_created: dateTime };
      setEquipements((prev) => [newRow, ...prev]); // push new row on top

      setNewData({
        num_aventaire: "",
        nom: [],
        collaborateur: "",
        emplacement: "",
        etat: "",
      });
      setErrors({});
      setShowAddModal(false);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="container">
      <h1>Equipements Table</h1>

      <button className="add-btn" onClick={() => setShowAddModal(true)}>
        Add New Equipement
      </button>

      <table className="table">
        <thead>
          <tr>
            <th>N° Aventaire</th>
            <th>Name</th>
            <th>Collaborateur</th>
            <th>Emplacement</th>
            <th>Etat</th>
            <th>Date Created</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {equipements.map((item) => (
            <tr key={item.ID}>
              <td>{item.num_aventaire}</td>
              <td>{item.nom}</td>
              <td>{item.collaborateur}</td>
              <td>{item.emplacement}</td>
              <td>
                <span className={`etat-circle ${item.etat?.toLowerCase()}`}></span>
                {item.etat}
              </td>
              <td>{item.date_created || "-"}</td>
              <td>
                <button
                  className="save-btn"
                  onClick={() => handleEditClick(item)}
                >
                  Modifier
                </button>
                <button
                  className="save-btn"
                  onClick={() => {
                    setSelectedId(item.ID);
                    setShowConfirm(true);
                  }}
                >
                  Annuler
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= ADD MODAL ================= */}
      {showAddModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Add Equipement</h2>

            <input
              placeholder="N° Aventaire"
              value={newData.num_aventaire}
              onChange={(e) =>
                setNewData({ ...newData, num_aventaire: e.target.value })
              }
            />
            {errors.num_aventaire && <small className="error-txt">{errors.num_aventaire}</small>}

            <div className="custom-select">
              <div
                className="select-box"
                onClick={() =>
                  setOpenDropdownAdd(openDropdownAdd === "name" ? null : "name")
                }
              >
                {newData.nom.length > 0
                  ? newData.nom.join(", ")
                  : "Select Name(s)"}
              </div>

              {openDropdownAdd === "name" && (
                <div className="dropdown-panel">
                  {nameList.map((name) => (
                    <div key={name} className="dropdown-item">
                      <label>
                        <input
                          type="checkbox"
                          checked={newData.nom.includes(name)}
                          onChange={() => {
                            const updated = newData.nom.includes(name)
                              ? newData.nom.filter((n) => n !== name)
                              : [...newData.nom, name];
                            setNewData({ ...newData, nom: updated });
                          }}
                        />
                        {name}
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {errors.nom && <small className="error-txt">{errors.nom}</small>}

            <input
              placeholder="Collaborateur"
              value={newData.collaborateur}
              onChange={(e) =>
                setNewData({ ...newData, collaborateur: e.target.value })
              }
            />
            {errors.collaborateur && <small className="error-txt">{errors.collaborateur}</small>}

            <input
              placeholder="Emplacement"
              value={newData.emplacement}
              onChange={(e) =>
                setNewData({ ...newData, emplacement: e.target.value })
              }
            />
            {errors.emplacement && <small className="error-txt">{errors.emplacement}</small>}

            <div className="custom-select">
              <div
                className="select-box"
                onClick={() =>
                  setOpenDropdownAdd(openDropdownAdd === "etat" ? null : "etat")
                }
              >
                {newData.etat || "Select Etat"}
              </div>

              {openDropdownAdd === "etat" && (
                <div className="dropdown-panel">
                  {etatList.map((etat) => (
                    <div
                      key={etat}
                      className="dropdown-item"
                      onClick={() => {
                        setNewData({ ...newData, etat });
                        setOpenDropdownAdd(null);
                      }}
                    >
                      {etat}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {errors.etat && <small className="error-txt">{errors.etat}</small>}

            <button className="save-btn" onClick={handleAdd}>
              Save
            </button>
            <button className="save-btn" onClick={() => setShowAddModal(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ================= EDIT MODAL ================= */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Edit Equipement</h2>

            <input
              placeholder="N° Aventaire"
              value={editData.num_aventaire}
              onChange={(e) =>
                setEditData({ ...editData, num_aventaire: e.target.value })
              }
            />
            {errors.num_aventaire && <small className="error-txt">{errors.num_aventaire}</small>}

            <div className="custom-select">
              <div
                className="select-box"
                onClick={() =>
                  setOpenDropdownEdit(
                    openDropdownEdit === "name" ? null : "name"
                  )
                }
              >
                {editData.nom.length > 0
                  ? editData.nom.join(", ")
                  : "Select Name(s)"}
              </div>

              {openDropdownEdit === "name" && (
                <div className="dropdown-panel">
                  {nameList.map((name) => (
                    <div key={name} className="dropdown-item">
                      <label>
                        <input
                          type="checkbox"
                          checked={editData.nom.includes(name)}
                          onChange={() => {
                            const updated = editData.nom.includes(name)
                              ? editData.nom.filter((n) => n !== name)
                              : [...editData.nom, name];
                            setEditData({ ...editData, nom: updated });
                          }}
                        />
                        {name}
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {errors.nom && <small className="error-txt">{errors.nom}</small>}

            <input
              placeholder="Collaborateur"
              value={editData.collaborateur}
              onChange={(e) =>
                setEditData({ ...editData, collaborateur: e.target.value })
              }
            />
            {errors.collaborateur && <small className="error-txt">{errors.collaborateur}</small>}

            <input
              placeholder="Emplacement"
              value={editData.emplacement}
              onChange={(e) =>
                setEditData({ ...editData, emplacement: e.target.value })
              }
            />
            {errors.emplacement && <small className="error-txt">{errors.emplacement}</small>}

            <div className="custom-select">
              <div
                className="select-box"
                onClick={() =>
                  setOpenDropdownEdit(
                    openDropdownEdit === "etat" ? null : "etat"
                  )
                }
              >
                {editData.etat || "Select Etat"}
              </div>

              {openDropdownEdit === "etat" && (
                <div className="dropdown-panel">
                  {etatList.map((etat) => (
                    <div
                      key={etat}
                      className="dropdown-item"
                      onClick={() => {
                        setEditData({ ...editData, etat });
                        setOpenDropdownEdit(null);
                      }}
                    >
                      {etat}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {errors.etat && <small className="error-txt">{errors.etat}</small>}

            <button className="save-btn" onClick={handleUpdate}>
              Save
            </button>
            <button className="save-btn" onClick={() => setShowModal(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ================= CONFIRM DELETE ================= */}
      {showConfirm && (
        <div className="confirm-popup">
          <p>Are you sure you want to delete this row?</p>
          <div className="confirm-buttons">
            <button className="yes-btn" onClick={handleDelete}>
              Yes
            </button>
            <button
              className="no-btn"
              onClick={() => {
                setShowConfirm(false);
                setSelectedId(null);
              }}
            >
              No
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;