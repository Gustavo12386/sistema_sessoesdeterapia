import { useState, useEffect } from 'react';
import styles from './MainPage.module.scss'
import { useNavigate } from 'react-router-dom'

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  date_birth: string;
  especiality_name: string;
}

interface Appointment {
  appointmentId: string;
  date: string;
  hour: string;
  status: "PENDENTE" | "FINALIZADA";
  googleMeetLink: string | null;
  googleCalendarStatus: string | null;
}

function MainPage(){
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]); 
  const navigate = useNavigate();

  useEffect(() => {
  async function loadPatient() {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8080/patient/me",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
      }

      const data: Patient = await response.json();

      setPatient(data);

    } catch {
      navigate("/login");
    }
  }

  loadPatient();

  async function loadAppointments() {
  const token = localStorage.getItem("token");

  if (!token) {
    navigate("/login");
    return;
  }

  const response = await fetch(
    "http://localhost:8080/patient/appointments",
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    console.error("Erro ao carregar agendamentos:", response.status);
    return;
  }

  const data: Appointment[] = await response.json();

  setAppointments(data);
}
loadAppointments()
}, [navigate]);



function handleLogout() {
  // Remove o token JWT
  localStorage.removeItem("token");

  // Redireciona para o login
  navigate("/login", { replace: true });
}

async function handleFinishAppointment(appointmentId: string) {

  const confirmed = window.confirm(
    "Deseja realmente finalizar esta sessão?"
  );

  if (!confirmed) return;

  const token = localStorage.getItem("token");

  if (!token) {
    navigate("/login");
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:8080/patient/appointments/${appointmentId}/finish`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("Não foi possível finalizar a sessão.");
    }

    // Atualiza o status sem precisar recarregar a página
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.appointmentId === appointmentId
          ? { ...appointment, status: "FINALIZADA" }
          : appointment
      )
    );
  } catch (error) {
    console.error(error);
    alert("Erro ao finalizar a sessão.");
  }


}

function isToday(date: string): boolean {
  const today = new Date();

  const todayFormatted = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  return date === todayFormatted;
}

  return(
    <section className={styles.panel}>
     <header className={styles['panel__header']}>
      <button
          type="button"
          className={styles["btn-quit"]}
          onClick={handleLogout}
        >
          Sair da página
        </button>
     </header>  

       <div className={styles['sections']}>
            
      {appointments.some(
        (appointment) => appointment.status === "PENDENTE" ) ? (
        <>
        <div className={styles.title}>
        <h1>
           Olá, {patient?.name || "Paciente"}, seja bem-vindo ao
           <span> painel das sessões</span>
        </h1>
      </div>
        <h2>Sessões a Realizar</h2>   
         <div className={styles['section__table-container']}>        
        <table className={styles['sections__table']}>
          <thead>
            <tr>
              <th>Dia da sessão</th>
              <th>Inicie sua Sessão</th>
              <th>Você finalizou a sessão?</th>
            </tr>
          </thead>
          <tbody>           
            {appointments.map((appointment) => (              
              <tr key={appointment.appointmentId}>

                <td className={styles["section-date"]}>
                  <span>
                    Data: {new Date(
                      `${appointment.date}T00:00:00`
                    ).toLocaleDateString("pt-BR")}
                  </span>

                  <span>
                    Horário: {appointment.hour.slice(0, 5)}
                  </span>
                </td>

                 <td className={styles["section-action"]}>
                  <button
                    type="button"
                    className={styles["btn-section-start"]}
                    disabled={
                      !isToday(appointment.date) ||
                      !appointment.googleMeetLink
                    }
                    onClick={() => {
                      if (appointment.googleMeetLink) {
                        window.open(
                          appointment.googleMeetLink,
                          "_blank",
                          "noopener,noreferrer"
                        );
                      }
                    }}
                  >
                    Iniciar Sessão
                  </button>
                </td>

                  <td className={styles['section-action']}>
                    {appointment.status === "PENDENTE" ? (
                      <button
                        type="button"                       
                        className={styles["btn-section-start"]}
                        onClick={() =>
                          handleFinishAppointment(appointment.appointmentId)
                        }
                      >
                        Finalizei!
                      </button>
                    ) : (
                      <span className={styles["section-finished"]}>
                        Sessão finalizada
                      </span>
                    )}
                   
                  </td>
              </tr>
            ))}
         
          </tbody>
        </table>
      </div>
      </>
      ) : (
        <div className={styles["appointments-renew"]}>
          <h1 className={styles["appointments-renew__title"]}>
            Parabéns não há mais sessões pendentes! Você deseja realizar mais sessões?
          </h1>
          <div className={styles["appointments-renew__btn"]}>
            <button 
              className={styles["btn-yes"]}
              type="button"
              onClick={() => navigate("/renew-confirmation")}
            >
              Sim
            </button>
            <button 
              className={styles["btn-no"]}
              type="button"             
            >
              Não
            </button>
          </div>  
          <div className={styles["appointments-textarea"]}>
            <h1 className={styles["appointments-renew__title"]}>Não quer continuar? Conte-nos o motivo!</h1>  
            <textarea placeholder='Digite aqui...'></textarea>
            <button 
              className={styles["btn-confirm"]}
              type="button"              
            >
              Enviar Resposta
            </button>
          </div>  
          
        </div>
      )}
    </div>
    </section>
  )
}

export default MainPage