
import { useEffect, useState, useRef } from 'react';
import NovoProjeto from './NovoProjeto';
import API from './api.js';

function mensagemErro(falha) {
    if (falha instanceof TypeError || falha instanceof SyntaxError) {
        return 'Não foi possível conectar à API. Verifique se o Codespace está ligado e se a porta 3000 está pública.';
    }

    return falha.message || 'Ocorreu um erro inesperado.';
}

function Gestao() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [token, setToken] = useState(
        localStorage.getItem('token') ?? ''
    );
    const [projetos, setProjetos] = useState([]);
    const [projetoEditando, setProjetoEditando] = useState(null);
    const [erro, setErro] = useState('');
    const [aviso, setAviso] = useState('');
    const [avisoLogin, setAvisoLogin] = useState('');
    const [carregando, setCarregando] = useState(false);

    const formularioRef = useRef(null);

    function sair() {
        localStorage.removeItem('token');
        setToken('');
        setProjetos([]);
        setProjetoEditando(null);
    }

    function tokenExpirado() {
        sair();
        setAvisoLogin('Sua sessão expirou. Entre novamente.');
    }

    async function entrar(e) {
        e.preventDefault();
        setErro('');
        setAvisoLogin('');
        setCarregando(true);

        try {
            const resposta = await fetch(API + '/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    senha: senha
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.erro || 'Não foi possível entrar.');
            }

            localStorage.setItem('token', dados.token);
            setToken(dados.token);
            setSenha('');

        } catch (falha) {
            setErro(mensagemErro(falha));
        } finally {
            setCarregando(false);
        }
    }

    async function buscarProjetos() {
        try {
            setCarregando(true);
            setErro('');

            const resposta = await fetch(API + '/api/projetos/todos', {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            });

            const dados = await resposta.json();

            if (resposta.status === 401) {
                tokenExpirado();
                return;
            }

            if (!resposta.ok) {
                throw new Error(
                    dados.erro || 'Erro ao buscar projetos.'
                );
            }

            setProjetos(dados);

        } catch (falha) {
            setErro(mensagemErro(falha));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        if (token) {
            buscarProjetos();
        }
    }, [token]);

    function editar(projeto) {
        setProjetoEditando(projeto);
        setAviso('');
        setErro('');

        formularioRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    async function excluir(id) {
        const confirmar = window.confirm(
            'Tem certeza que deseja excluir este projeto?'
        );

        if (!confirmar) {
            return;
        }

        setErro('');
        setAviso('');

        try {
            const resposta = await fetch(
                API + '/api/projetos/' + id,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': 'Bearer ' + token
                    }
                }
            );

            if (resposta.status === 401) {
                tokenExpirado();
                return;
            }

            if (!resposta.ok) {
                const dados = await resposta.json();

                throw new Error(
                    dados.erro || 'Não foi possível excluir o projeto.'
                );
            }

            setProjetos((anteriores) =>
                anteriores.filter((projeto) => projeto.id !== id)
            );

            setAviso('Projeto excluído com sucesso!');

            if (projetoEditando?.id === id) {
                setProjetoEditando(null);
            }

        } catch (falha) {
            setErro(mensagemErro(falha));
        }
    }

    function projetoSalvo() {
        setProjetoEditando(null);
        buscarProjetos();
    }

    if (!token) {
        return (
            <section className="gestao">
                <h2>Gestão</h2>

                {avisoLogin && (
                    <p className="aviso">{avisoLogin}</p>
                )}

                <form onSubmit={entrar}>
                    <label>
                        E-mail
                        <input
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Senha
                        <input
                            name="senha"
                            type="password"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                        />
                    </label>

                    <button type="submit" disabled={carregando}>
                        {carregando ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>

                {erro && <p className="erro">{erro}</p>}
            </section>
        );
    }

    return (
        <section className="gestao">
            <h2>Gestão</h2>

            <button onClick={sair}>
                Sair
            </button>

            <div ref={formularioRef}>
                <NovoProjeto
                    key={projetoEditando?.id ?? 'novo'}
                    token={token}
                    projeto={projetoEditando}
                    onSalvo={projetoSalvo}
                    onTokenExpirado={tokenExpirado}
                />
            </div>

            {projetoEditando && (
                <button
                    type="button"
                    onClick={() => setProjetoEditando(null)}
                >
                    Cancelar edição
                </button>
            )}

            <h3>Projetos cadastrados</h3>

            {carregando && <p>Carregando projetos...</p>}

            {erro && <p className="erro">{erro}</p>}

            {aviso && <p className="aviso">{aviso}</p>}

            {!carregando && projetos.length === 0 && !erro && (
                <p>Nenhum projeto cadastrado.</p>
            )}

            <div className="cards">
                {projetos.map((projeto) => (
                    <article className="card" key={projeto.id}>
                        <h3>{projeto.nome}</h3>

                        <p className="meta">
                            {projeto.tecnologias} · {projeto.ano}
                        </p>

                        <p>{projeto.descricao}</p>

                        {projeto.link_github && (
                            <a
                                href={projeto.link_github}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Ver no GitHub
                            </a>
                        )}

                        <div className="acoes">
                            <button onClick={() => editar(projeto)}>
                                Editar
                            </button>

                            <button
                                className="btn-perigo"
                                onClick={() => excluir(projeto.id)}
                            >
                                Excluir
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default Gestao;
