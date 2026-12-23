import { useState, useEffect } from 'react';
import styles from './MainPage.module.scss'
import { useNavigate } from 'react-router-dom'

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  date_birth: string;
  especialityId: string;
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
  const [answerfinish, setAnswerfinish] = useState(true);
  const [newsessions, setNewsessions] = useState(true);
  const [error, setError] = useState("");
  const [id, setId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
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
      console.log("Paciente retornado pelo backend:", data);
      console.log("Information ID:", data.id);
      console.log("Especiality ID:", data.especialityId);

      setPatient(data);
      setId(data.id);

      setPatient(data);
      setId(data.id);

      console.log("ID do paciente:", data.id);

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

const answershow = () => {
  if(answerfinish){
    setAnswerfinish(false)
    setNewsessions(true)
  } else{
    setAnswerfinish(true)
  }
}

const newsessionshow = () => {
  if(newsessions){
    setNewsessions(false)
    setAnswerfinish(true)
  } else{
    setNewsessions(true)
  }
}

const handleSubmitfinish = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.currentTarget);

  const payload = {
    patientId: formData.get("patientId"),
    answer: formData.get("answer"),   

  };

    const token = localStorage.getItem("token");

  if (!token) {
    navigate("/login");
    return;
  }

  try {
    
    console.log("Dados enviados:", payload);

    const response = await fetch(
      `http://localhost:8080/answer/save`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      }
    );

    const responseText = await response.text();

    let result;

    try {
      result = responseText
        ? JSON.parse(responseText)
        : {};
    } catch {
      result = {
        message: responseText
      };
    }

    if (!response.ok) {
      throw new Error(
        result.message || "Não foi possível enviar a mensagem."
      );
    }

    console.log("Mensagem enviada:", result);

    alert("Resposta enviada com sucesso!");

    setAnswerfinish(true);

  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Erro no envio."
    );

    console.error("Erro no envio:", error);

  } 
};

  async function handleSubmitRenew(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (!patient?.id || !patient?.especialityId) {
    setMessage("Não foi possível identificar o paciente ou a especialidade.");
    return;
  }

  try {
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email")?.toString().trim();

    if (!email || email !== patient.email) {
      throw new Error("O e-mail informado não corresponde ao cadastro.");
    }

    const params = new URLSearchParams({
      informationId: patient.id,
      especialityId: patient.especialityId
    });

    navigate(`/renew-confirmation?${params.toString()}`);

  } catch (error) {
    console.error(error);

    setMessage(
      error instanceof Error
        ? error.message
        : "Não foi possível iniciar a renovação."
    );
  } finally {
    setLoading(false);
  }
}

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
              onClick={newsessionshow}
            >
              Sim
            </button>
            <button 
              className={styles["btn-no"]}
              type="button"     
              onClick={answershow}        
            >
              Não
            </button>
          </div>  
        {!answerfinish  && (  
          <form
            className={styles["appointments-textarea"]}
            onSubmit={handleSubmitfinish}
          >
            <h1 className={styles["appointments-answer__title"]}>
              Não quer continuar? Conte-nos o motivo!
            </h1>           

            <textarea
              name="answer"
              placeholder="Digite aqui..."
              required
              className={styles.textareaanswer}
            />

            <input
              type="hidden"
              name="patientId"
              value={id}
            />

            <button
              className={styles["btn-confirm-answer"]}
              type="submit"
            >
              {loading ? "Enviando..." : "Enviar Reposta"}
            </button>
          </form>
          
        )}
        {!newsessions && (  
          <form
            className={styles["appointments-textarea"]}  
            onSubmit={handleSubmitRenew}          
          >
            <h1 className={styles["appointments-renewsessions__title"]}>
              Para Continuar confirme seu email para a renovação das sessões
            </h1>           

            <input
              type="email"
              name="email"
              placeholder="Digite seu email"
              required
              className={styles.inputemail}
            />
            <br></br>
            <button
              className={styles["btn-confirm-newsessions"]}
              type="submit"
            >
             {loading ? "Prosseguindo..." : "Prosseguir"}
            </button>
          </form>
        )}
        </div>
      )}
       {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}

    </div>
    </section>
  )
}

export default MainPage