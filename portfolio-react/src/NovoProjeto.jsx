
import { useState } from 'react';
import API from './api.js';

function NovoProjeto({ token, projeto, onSalvo, onTokenExpirado }) {
    const [nome, setNome] = useState(projeto?.nome ?? '');
    const [descricao, setDescricao] = useState(projeto?.descricao ?? '');
    const [tecnologias, setTecnologias] = useState(projeto?.tecnologias ?? '');
    const [link_github, setLinkGithub] = useState(projeto?.link_github ?? '');
    const [ano, setAno] = useState(projeto?.ano ?? new Date().getFullYear());
    const [aviso, setAviso] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    async function salvar(e) {
        e.preventDefault();
        setAviso('');
        setErro('');
        setCarregando(true);

        try {
            const resposta = await fetch(
                API + '/api/projetos' + (projeto ? '/' + projeto.id : ''),
                {
                    method: projeto ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    },
                    body: JSON.stringify({
                        nome,
                        descricao,
                        tecnologias,
                        link_github,
                        ano: Number(ano)
                    })
                }
            );

            const dados = await resposta.json();

            if (resposta.status === 401) {
                onTokenExpirado();
                return;
            }

            if (!resposta.ok) {
                throw new Error(dados.erro || 'Não foi possível salvar o projeto.');
            }

            setAviso(
                projeto
                    ? 'Projeto atualizado com sucesso!'
                    : 'Projeto cadastrado com sucesso!'
            );

            setNome('');
            setDescricao('');
            setTecnologias('');
            setLinkGithub('');
            setAno(new Date().getFullYear());

            onSalvo();
        } catch (falha) {
            setErro(falha.message);
        } finally {
            setCarregando(false);
        }
    }

    return (
        <section className="novo-projeto">
            <h3>{projeto ? 'Editar projeto' : 'Novo projeto'}</h3>

            <form onSubmit={salvar}>
                <label>
                    Nome
                    <input
                        name="nome"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Descrição
                    <textarea
                        name="descricao"
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                    />
                </label>

                <label>
                    Tecnologias
                    <input
                        name="tecnologias"
                        value={tecnologias}
                        onChange={(e) => setTecnologias(e.target.value)}
                    />
                </label>

                <label>
                    Link do GitHub
                    <input
                        name="link_github"
                        type="url"
                        value={link_github}
                        onChange={(e) => setLinkGithub(e.target.value)}
                    />
                </label>

                <label>
                    Ano
                    <input
                        name="ano"
                        type="number"
                        value={ano}
                        onChange={(e) => setAno(e.target.value)}
                        required
                    />
                </label>

                <button type="submit" disabled={carregando}>
                    {carregando ? 'Salvando...' : 'Salvar'}
                </button>
            </form>

            {aviso && <p className="aviso">{aviso}</p>}
            {erro && <p className="erro">{erro}</p>}
        </section>
    );
}

export default NovoProjeto;
