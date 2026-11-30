
import { Link } from 'react-router-dom';

function NaoEncontrada() {
    return (
        <section className="nao-encontrada">
            <h2>Página não encontrada</h2>
            <p>Desculpe, o endereço que você tentou acessar não existe.</p>
            <Link to="/">Voltar para o Início</Link>
        </section>
    );
}

export default NaoEncontrada;
