import { useToast } from '../../context/ToastContext';

export default function HaideeFooter() {
  const { showToast } = useToast();

  return (
    <footer className="main-footer">
      <div className="container footer-grid">
        <div>
          <h4>Peluquería y Barbería Haidee</h4>
        </div>
        <div>
          <h4>Servicio al Cliente</h4>
          <ul>
            <li>
              <a
                href="#horarios"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Horario: Lunes a Sábado 9:00 AM - 6:00 PM', 'haidee');
                }}
              >
                Horarios de Atención
              </a>
            </li>
            <li>
              <a
                href="#citas"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Reserva tu turno con anticipación', 'haidee');
                }}
              >
                Política de Citas
              </a>
            </li>
            <li>
              <a
                href="#soporte"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Atención vía WhatsApp disponible', 'haidee');
                }}
              >
                Soporte Directo
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4>Encuéntranos en Redes Sociales</h4>
          <div className="social-icons">
            <a
              href="#instagram"
              aria-label="Instagram"
              onClick={(e) => {
                e.preventDefault();
                showToast('Próximamente enlace de Instagram de Barbería Haidee', 'haidee');
              }}
            >
              <i className="fa-brands fa-instagram" />
            </a>
            <a
              href="#whatsapp"
              aria-label="WhatsApp"
              onClick={(e) => {
                e.preventDefault();
                showToast('Agenda tu cita directamente desde el botón Agendar Cita', 'haidee');
              }}
            >
              <i className="fa-brands fa-whatsapp" />
            </a>
            <a
              href="#facebook"
              aria-label="Facebook"
              onClick={(e) => {
                e.preventDefault();
                showToast('Próximamente enlace de Facebook de Barbería Haidee', 'haidee');
              }}
            >
              <i className="fa-brands fa-facebook" />
            </a>
            <a
              href="#tiktok"
              aria-label="TikTok"
              onClick={(e) => {
                e.preventDefault();
                showToast('Próximamente enlace de TikTok de Barbería Haidee', 'haidee');
              }}
            >
              <i className="fa-brands fa-tiktok" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
