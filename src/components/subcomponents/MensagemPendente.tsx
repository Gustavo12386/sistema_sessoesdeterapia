import styles from '../Mensagem.module.scss';

function MensagemPendente() {
    return (
     <main className={styles.consult}>
       <header className={styles.consultheader}>
        <h1 className={styles.consulttitle}>Seu cadastro está pendente de aprovação.
          Em breve, você receberá as informações da consulta por WhatsApp ou e-mail.
        </h1>        
       </header>        
    </main>     
    );
}    

export default MensagemPendente;