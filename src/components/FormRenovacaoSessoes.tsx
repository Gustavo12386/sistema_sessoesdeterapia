import styles from './FormDados.module.scss'
import { useState, useEffect} from "react";
import FormPagamento from './FormPagamento';
import { Link, useSearchParams } from "react-router-dom";

const API_URL = "http://localhost:8080";

function FormRenovacaoSessoes(){
  const [searchParams] = useSearchParams();
    
  const [especialityId] = useState(
  searchParams.get("especialityId") ?? ""
);
 
  const [dates, setDates] = useState([]);
  
  const [selectedDates, setSelectedDates] = useState([]);
  const [hoursByDate, setHoursByDate] = useState({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const[formpayment, setFormpayment] = useState(false);  

  const informationId = searchParams.get("informationId");
  const patientId = informationId;

  useEffect(() => {
    if (!especialityId) {
        setError("Especialidade não identificada.");
        return;
    }

    async function loadDates() {
        try {
        const response = await fetch(
            `${API_URL}/especialities/${especialityId}/dates`
        );

        if (!response.ok) {
            throw new Error("Erro ao consultar datas.");
        }

        const data = await response.json();
        setDates(data);

        } catch (error) {
        setError(
            error instanceof Error
            ? error.message
            : "Erro ao consultar datas."
        );
        }
    }

    loadDates();
    }, []);

  
const handleDateCheck = async (date, checked) => {
   if (checked) {
    try {
      const response = await fetch(
        `${API_URL}/especialities/${especialityId}/dates/${date.dateId}/hours`
      );

      if (!response.ok) {
        throw new Error("Erro ao buscar horários.");
      }

      const data = await response.json();

      setHoursByDate(prev => ({
        ...prev,
        [date.dateId]: data
      }));

      setSelectedDates(prev => [
        ...prev,
        {
          dateId: date.dateId,
          dateValue: date.currentDate,
          hourId: ""
        }
      ]);

    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Erro ao buscar horários."
      );
    }

  } else {
    setSelectedDates(prev =>
      prev.filter(item => item.dateId !== date.dateId)
    );

    setHoursByDate(prev => {
      const updated = { ...prev };
      delete updated[date.dateId];
      return updated;
    });
  }
};

const handleHourChange = (dateId, hourId) => {
  setSelectedDates(prev =>
    prev.map(item =>
      item.dateId === dateId
        ? { ...item, hourId }
        : item
    )
  );
};

const handleSubmit = async (e) => {
  e.preventDefault(); 

  // Validação da especialidade e datas
  if (!especialityId || selectedDates.length === 0) {
    setError("Selecione a especialidade e pelo menos uma data.");
    return;
  }

  // Validação dos horários
  const incomplete = selectedDates.some(
    item => !item.hourId
  );

  if (incomplete) {
    setError("Selecione um horário para cada data escolhida.");
    return;
  }

  setError("");

  const payload = {
  especialityId,
  patientId: informationId,
  appointments: selectedDates.map(item => ({
    dateId: item.dateId,
    hourId: item.hourId
  }))
};

  try {
    setLoading(true);

    console.log("Dados enviados:", payload);

    const response = await fetch(
      `${API_URL}/patient/registersessionsrenew`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Não foi possível renovar as sessões."
      );
    }

    setFormpayment(true);

    console.log("Sessoes renovadas:", result);

  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Erro no cadastro."
    );

    console.error("Erro no cadastro:", error);

  } finally {
    setLoading(false);
  }
};
  return(
    <>  
  <form className={styles.consultform} onSubmit={handleSubmit}>
   <input
     type="hidden"
     name="especialityId"
     value={especialityId}
    />
  
    <input
      type="hidden"
      name="patientId"
      value={patientId}
    />
    
   <div className={styles.datesandhours}>

    <h1 className={styles.titleform2}>
      Selecione as datas e horários disponíveis
    </h1>

    <div className={styles.field}>
      <label>Agende suas datas:</label>

      {dates.map(date => (
        <div
          className={styles.fieldcheckbox}
          key={date.dateId}
        >
          <input
            type="checkbox"
            id={date.dateId}
            checked={selectedDates.some(
              item => item.dateId === date.dateId
            )}
            onChange={e =>
              handleDateCheck(date, e.target.checked)
            }
          />

          <label htmlFor={date.dateId}>
            {date.currentDate}
          </label>
        </div>
      ))}
    </div>

    <div className={styles.field}>
      <label>Agende seus horários:</label>

      {selectedDates.map(selectedDate => (
        <div key={selectedDate.dateId}>

          <label>
            Data: {selectedDate.dateValue}
          </label>

          <select
            value={selectedDate.hourId}
            onChange={e =>
              handleHourChange(
                selectedDate.dateId,
                e.target.value
              )
            }
            className={styles.selecthour}
          >
            <option value="">
              Selecione um horário
            </option>

            {(hoursByDate[selectedDate.dateId] || []).map(hour => (
              <option
                key={hour.hourId}
                value={hour.hourId}
              >
                {hour.currentHour}
              </option>
            ))}
          </select>

        </div>
      ))}
    </div>

  </div>

  {error && (
    <p role="alert" className={styles.error}>
      {error}
    </p>
  )}

  <div className={styles['consult-actions']}>
    <button
      type="submit"
      className={styles['btn-next']}
      disabled={        
        loading
      }
    >
      {loading ? "Avançando..." : "Avançar"}
    </button>
     <Link to="https://docs.google.com/forms/d/e/1FAIpQLScRdYtBDKymb-4OO4doRrn10hwuata-tjJhFxtFrP1lPHx7BQ/viewform?usp=publish-editor"
        id="btn-dificulty" className={styles['btn-dificulty']} type='button'>
          Estou com dificuldades para realizar o cadastro
     </Link>  
  </div>

</form>
   {formpayment && informationId && (
      <FormPagamento
        informationId={informationId}       
      />
    )}
    </>
  );  
   
}

export default FormRenovacaoSessoes