import styles from '../Mensagem.module.scss';

function MensagemFalha() {
    return (
     <main className={styles.consult}>
       <header className={styles.consultheader}>
        <h1 className={styles.consulttitle}>Ocorreu um erro ao enviar o cadastro. Por favor, tente novamente mais tarde.</h1>        
       </header>        
    </main>     
    );
}    

export default MensagemFalha;