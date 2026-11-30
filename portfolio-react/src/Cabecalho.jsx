import {Link} from 'react-router-dom';

function Cabecalho() {
  return (
    <header>
      <h1>Meu Portfólio</h1>
      <nav>
        <Link to="/">Início</Link>
        <Link to="/">Sobre</Link>
        <Link to="/">Projetos</Link>
        <Link to="/">Catálogo</Link>
        <Link to="/">Contato</Link>
        <Link to="/gestao">Gestão</Link>

      </nav>
    </header>
  );
}

export default Cabecalho;