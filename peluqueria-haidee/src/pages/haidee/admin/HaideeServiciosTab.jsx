import { useState } from 'react';
import { useHaideeData } from '../../../context/HaideeDataContext';
import { useToast } from '../../../context/ToastContext';
import { DEFAULT_SERVICE_IMG } from '../../../data/haideeData';
import {
  api,
  mapServiceFromApi,
  SERVICE_STATUS_OPTIONS,
  SERVICE_TYPE_OPTIONS,
  USE_REMOTE_API
} from '../../../services/api';
import { generateCode } from '../../../utils/ids';

export default function HaideeServiciosTab() {
  const {
    haideeServices,
    setHaideeServices,
    servicesLoading,
    servicesError,
    refreshServices,
    adminSession
  } = useHaideeData();
  const { showToast } = useToast();

  const [editId, setEditId] = useState(null);
  const [serviceCode, setServiceCode] = useState('');
  const [name, setName] = useState('');
  const [tipoFk, setTipoFk] = useState(SERVICE_TYPE_OPTIONS[0].value);
  const [estadoFk, setEstadoFk] = useState(SERVICE_STATUS_OPTIONS[0].value);
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [desc, setDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loadingEditId, setLoadingEditId] = useState(null);
  const [formError, setFormError] = useState('');

  const isAdmin =
    !USE_REMOTE_API ||
    adminSession?.backendRole === 'ROL-ADMIN' ||
    adminSession?.rol === 'ROL-ADMIN' ||
    adminSession?.role === 'ADMIN_HAIDEE';

  const resetForm = () => {
    setEditId(null);
    setServiceCode('');
    setName('');
    setTipoFk(SERVICE_TYPE_OPTIONS[0].value);
    setEstadoFk(SERVICE_STATUS_OPTIONS[0].value);
    setPrice('');
    setDuration('');
    setDesc('');
    setFormError('');
  };

  const applyServiceToForm = (srv) => {
    setEditId(srv.id);
    setServiceCode(srv.Srv_prikey || String(srv.id));
    setName(srv.Svc_nombre || srv.name || '');
    setTipoFk(srv.Srv_fky_tp || SERVICE_TYPE_OPTIONS[0].value);
    setEstadoFk(srv.Srv_estado || SERVICE_STATUS_OPTIONS[0].value);
    setPrice(String(srv.Svr_precio ?? srv.price ?? ''));
    setDuration(String(srv.Srv_tiempo ?? srv.duration ?? ''));
    setDesc(srv.Srv_descrp ?? srv.desc ?? '');
    setFormError('');
  };

  const handleEdit = async (srv) => {
    if (!USE_REMOTE_API) {
      applyServiceToForm(srv);
      return;
    }

    setLoadingEditId(srv.id);
    setFormError('');
    try {
      const resBody = await api.services.getById(srv.id);
      const raw = resBody?.data ?? resBody;
      const mapped = mapServiceFromApi(raw, DEFAULT_SERVICE_IMG);
      applyServiceToForm(mapped || srv);
    } catch (err) {
      applyServiceToForm(srv);
      showToast(err?.message || 'No se pudo consultar el detalle del servicio.', 'haidee');
    } finally {
      setLoadingEditId(null);
    }
  };

  const handleDelete = async (id, label) => {
    setFormError('');
    if (!USE_REMOTE_API) {
      setHaideeServices((prev) => prev.filter((s) => s.id !== id));
      if (editId === id) resetForm();
      showToast('Servicio eliminado', 'haidee');
      return;
    }

    setDeletingId(id);
    try {
      await api.services.delete(id);
      setHaideeServices((prev) => prev.filter((s) => String(s.id) !== String(id)));
      if (String(editId) === String(id)) resetForm();
      showToast(`Servicio "${label || id}" eliminado`, 'haidee');
    } catch (err) {
      const msg = err?.message || 'No se pudo eliminar el servicio.';
      setFormError(msg);
      showToast(msg, 'haidee');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const nombreClean = name.trim();
    const tiempoNum = parseInt(duration, 10);
    const precioNum = parseFloat(price);

    if (!nombreClean) {
      setFormError('El nombre del servicio es obligatorio.');
      return;
    }
    if (Number.isNaN(tiempoNum) || tiempoNum <= 0) {
      setFormError('La duración debe ser mayor a 0 minutos.');
      return;
    }
    if (Number.isNaN(precioNum) || precioNum < 0) {
      setFormError('El precio debe ser mayor o igual a 0.');
      return;
    }

    if (!USE_REMOTE_API) {
      const tipoLabel =
        SERVICE_TYPE_OPTIONS.find((t) => t.value === tipoFk)?.label || tipoFk;
      const payload = {
        name: nombreClean,
        category: tipoLabel,
        price: precioNum,
        duration: tiempoNum,
        specialist: tipoLabel,
        desc: desc.trim()
      };
      if (editId !== null) {
        setHaideeServices((prev) =>
          prev.map((s) => (s.id === editId ? { ...s, ...payload } : s))
        );
        showToast(`Servicio "${nombreClean}" actualizado`, 'haidee');
      } else {
        const nextId = generateCode('SRV');
        setHaideeServices((prev) => [
          { id: nextId, ...payload, img: DEFAULT_SERVICE_IMG },
          ...prev
        ]);
        showToast(`Servicio "${nombreClean}" agregado`, 'haidee');
      }
      resetForm();
      return;
    }

    setSaving(true);
    try {
      if (editId !== null) {
        const resBody = await api.services.update(editId, {
          Svc_nombre: nombreClean,
          Srv_descrp: desc.trim(),
          Srv_tiempo: tiempoNum,
          Svr_precio: precioNum,
          Srv_fky_tp: tipoFk,
          Srv_estado: estadoFk
        });
        const updated = mapServiceFromApi(resBody?.data ?? resBody, DEFAULT_SERVICE_IMG);
        if (updated) {
          setHaideeServices((prev) =>
            prev.map((s) => (String(s.id) === String(editId) ? updated : s))
          );
        } else {
          await refreshServices();
        }
        showToast(`Servicio "${nombreClean}" actualizado en el servidor`, 'haidee');
      } else {
        const finalId = (serviceCode.trim() || generateCode('SRV')).slice(0, 20);
        const resBody = await api.services.create({
          Srv_prikey: finalId,
          Svc_nombre: nombreClean,
          Srv_descrp: desc.trim() || undefined,
          Srv_tiempo: tiempoNum,
          Svr_precio: precioNum,
          Srv_fky_tp: tipoFk,
          Srv_estado: estadoFk
        });
        const created = mapServiceFromApi(resBody?.data ?? resBody, DEFAULT_SERVICE_IMG);
        if (created) {
          setHaideeServices((prev) => [...prev, created]);
        } else {
          await refreshServices();
        }
        showToast(`Servicio "${nombreClean}" creado (${finalId})`, 'haidee');
      }
      resetForm();
    } catch (err) {
      const msg = err?.message || 'Error al guardar el servicio en el servidor.';
      setFormError(msg);
      showToast(msg, 'haidee');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-section">
      <div className="dashboard-top">
        <div>
          <h1>Editar Servicios del Salón</h1>
          <p className="subtitle">
            Agrega, edita o elimina servicios directamente en la base de datos.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {USE_REMOTE_API && (
            <button
              type="button"
              className="action-mini-btn"
              onClick={() => refreshServices().catch(() => {})}
              disabled={servicesLoading}
            >
              <i className="fa-solid fa-rotate" /> {servicesLoading ? 'Cargando...' : 'Recargar'}
            </button>
          )}
          <button type="button" className="primary-btn" onClick={resetForm}>
            <i className="fa-solid fa-plus" /> Nuevo Servicio
          </button>
        </div>
      </div>

      {!isAdmin && (
        <p style={{ color: '#b45309', marginBottom: 14 }} role="alert">
          Tu sesión actual no tiene rol de administrador (<code>ROL-ADMIN</code>). Podrás consultar
          servicios, pero crear, editar o eliminar requiere permisos de administrador.
        </p>
      )}

      {servicesError && (
        <p style={{ color: '#be123c', marginBottom: 14 }} role="alert">
          {servicesError}
        </p>
      )}

      <div className="two-col-grid">
        <div className="card-box">
          <h3>
            <i className={editId !== null ? 'fa-solid fa-pen-to-square' : 'fa-solid fa-plus'} />{' '}
            {editId !== null ? `Editando: ${editId}` : 'Registrar Servicio'}
          </h3>
          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="srvCode">Código / ID (Srv_prikey)</label>
                <input
                  type="text"
                  id="srvCode"
                  value={serviceCode}
                  onChange={(e) => setServiceCode(e.target.value)}
                  placeholder="Ej. SRV-003 (opcional)"
                  maxLength={20}
                  disabled={editId !== null}
                />
              </div>

              <div className="input-group">
                <label htmlFor="srvEstado">Estado</label>
                <select
                  id="srvEstado"
                  value={estadoFk}
                  onChange={(e) => setEstadoFk(e.target.value)}
                  required
                >
                  {SERVICE_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.value})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="srvName">Nombre del servicio</label>
              <input
                type="text"
                id="srvName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Corte degradado + perfilado de barba"
                maxLength={80}
                required
              />
            </div>

            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="srvTipo">Tipo de servicio</label>
                <select
                  id="srvTipo"
                  value={tipoFk}
                  onChange={(e) => setTipoFk(e.target.value)}
                  required
                >
                  {SERVICE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.value})
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="srvPrice">Precio ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  id="srvPrice"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="12.00"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="srvDuration">Duración (minutos)</label>
              <input
                type="number"
                min="5"
                step="5"
                id="srvDuration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="45"
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="srvDesc">Descripción del servicio</label>
              <textarea
                id="srvDesc"
                rows={3}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Incluye lavado, aplicación de producto, acabado..."
              />
            </div>

            {formError && (
              <p style={{ color: '#be123c', fontSize: '0.88rem', marginBottom: 10 }} role="alert">
                {formError}
              </p>
            )}

            <button type="submit" className="primary-btn full-width" disabled={saving}>
              <i className="fa-solid fa-floppy-disk" />{' '}
              {saving ? 'Guardando...' : editId !== null ? 'Actualizar Servicio' : 'Guardar Servicio'}
            </button>
          </form>
        </div>

        <div className="card-box">
          <h3>
            <i className="fa-solid fa-scissors" /> Servicios Disponibles
          </h3>
          <p className="hint">Edita precios, duración o estado en tiempo real.</p>
          <div className="cards-stack">
            {servicesLoading && haideeServices.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>Cargando servicios...</p>
            ) : haideeServices.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No hay servicios registrados.</p>
            ) : (
              haideeServices.map((srv) => (
                <div className="admin-item-card" key={srv.id}>
                  <div>
                    <strong>
                      {srv.name}{' '}
                      <small style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                        ({srv.id})
                      </small>
                    </strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                      {srv.category} · <strong>${Number(srv.price).toFixed(2)}</strong> ·{' '}
                      {srv.duration} min · {srv.status || srv.Srv_estado}
                    </div>
                    {srv.desc && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {srv.desc}
                      </div>
                    )}
                  </div>
                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="action-mini-btn"
                      onClick={() => handleEdit(srv)}
                      disabled={loadingEditId === srv.id || deletingId === srv.id}
                    >
                      <i className="fa-solid fa-pen" />{' '}
                      {loadingEditId === srv.id ? 'Cargando...' : 'Editar'}
                    </button>
                    <button
                      type="button"
                      className="danger-mini-btn"
                      onClick={() => handleDelete(srv.id, srv.name)}
                      disabled={deletingId === srv.id}
                      aria-label={`Eliminar ${srv.name}`}
                    >
                      <i className="fa-solid fa-trash" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
