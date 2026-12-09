import styles from '../Mensagem.module.scss';

function MensagemSucesso() {
  return (    
    <main className={styles.consult}>
       <header className={styles.consultheader}>
        <h1 className={styles.consulttitle}>Cadastro enviado com sucesso! Em breve, você receberá as informações da consulta por WhatsApp ou e-mail.
           Se o e-mail não aparecer na caixa de entrada, confira a pasta de spam.
        </h1>        
       </header>        
    </main>    
  );
}

export default MensagemSucesso;