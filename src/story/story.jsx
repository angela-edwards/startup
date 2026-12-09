import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMultiplayer } from '../multiplayer/multiplayer';
import './story.css';

const storyScenes = {
    beginning: {
        title: 'Who am I?',
        text: 'You wake up in a dark room. A screen on the wall tells you exactly who you are supposed to be.',
        choices: [
            {
                text: 'Follow the instructions on the screen.',
                nextScene: 'follow'
            },
            {
                text: 'Ignore the screen and explore the room.',
                nextScene: 'explore'
            }
        ]
    },

    follow: {
        title: 'The Perfect Role',
        text: 'You follow the instructions and enter a bright hallway. Everyone smiles at you, but their expressions seem rehearsed. You notice a locked door marked with a symbol you have never seen before.',
        choices: [
            {
                text: 'Ask someone about the locked door.',
                nextScene: 'question'
            },
            {
                text: 'Try to find another way inside.',
                nextScene: 'secret'
            }
        ]
    },

    explore: {
        title: 'Behind the Walls',
        text: 'not written yet',
        choices: [
            {
                text: 'Take the note and leave quickly.',
                nextScene: 'secret'
            },
            {
                text: 'Wait and see who enters.',
                nextScene: 'question'
            }
        ]
    },

    question: {
        title: 'Uncomfortable Answers',
        text: 'You poke the girl next to you. She turns to you with a wide smile, the corner of her mouth trembling. She introduces herself as Amber, president of the student council. When you ask about the door, her expression flashes, and you barely notice the fear in her eyes.',
        choices: [
            {
                text: 'Follow them.',
                nextScene: 'secret'
            },
            {
                text: 'Investigate the symbol yourself.',
                nextScene: 'ending'
            }
        ]
    },

    secret: {
        title: 'The Hidden Truth',
        text: 'to be written',
        choices: [
            {
                text: 'Keep searching.',
                nextScene: 'ending'
            },
            {
                text: 'Leave before anyone finds you.',
                nextScene: 'question'
            }
        ]
    },

    ending: {
        title: 'Your Story Has Begun',
        text: 'to be written',
        choices: []
    }
};

export function Story() {
    const [searchParams] = useSearchParams();

    //check if multiplayer story
    const isMultiplayer = searchParams.get('mode') === 'multiplayer';

    // get shared multiplayer info
    const {
        room,
        playerId,
        sendRoomMessage
    } = useMultiplayer();

    // single player story state
    const [singlePlayerScene, setSinglePlayerScene] = useState(() => {
        const savedScene = localStorage.getItem('dtCurrentScene');

        if (savedScene && storyScenes[savedScene]) {
            return savedScene;
        }

        return 'beginning';
    });

    //keeps track of scenes
    const [singlePlayerVisitedScenes, setSinglePlayerVisitedScenes] = useState(() => {
        const savedScenes = localStorage.getItem('dtVisitedScenes');

        if (savedScenes) {
            return JSON.parse(savedScenes);
        }
        return ['beginning'];
    });

    useEffect(() => {
        localStorage.setItem('dtCurrentScene', singlePlayerScene);
        localStorage.setItem('dtVisitedScenes', JSON.stringify(singlePlayerVisitedScenes));
    }, [singlePlayerScene, singlePlayerVisitedScenes]);

    // determine which scene to display
    const currentScene = isMultiplayer
        ? room?.currentScene || 'beginning'
        : singlePlayerScene;
    
    const visitedScenes = isMultiplayer
        ? room?.visitedScenes || ['beginning']
        : singlePlayerVisitedScenes;
    
    const scene = storyScenes[currentScene] || storyScenes.beginning;
    
    // check if player is host
    const isHost = room && playerId === room.hostId;

    //move to scene selected by player
    function chooseScene(nextScene) {
        console.log('next scene:', nextScene);
        console.log('multiplayer:', isMultiplayer);
        console.log('host:', isHost);

        if (isMultiplayer) {
            if (!isHost) {
                return;
            }

            sendRoomMessage({
                type: 'chooseScene',
                nextScene: nextScene
            });
        } else {
            setSinglePlayerScene(nextScene);
            if (!singlePlayerVisitedScenes.includes(nextScene)) {
                setSinglePlayerVisitedScenes(previousScenes => [...previousScenes, nextScene]);
            }
        }
    }

    //restart
    function restartStory() {
        if (isMultiplayer) {
            if (!isHost) {
                return;
            }
            sendRoomMessage({
                type: 'restartStory'
            });
        } else {
            setSinglePlayerScene('beginning');
            setSinglePlayerVisitedScenes(['beginning']);
        }
    }
    
    if (isMultiplayer && !room) {
        return (
            <main className="story-page container py-4">
                <h1>Divergent Threads</h1>
                <p>waiting for multiplayer room info...</p>
                <Link to="/friends" className="btn btn-secondary">
                return to friends</Link>
            </main>
        );
    }

    return (
        <main className="story-page container py-4">
            <h1>Divergent Threads</h1>
            <p>Discover the truth behind your assigned role.</p>

            {isMultiplayer && (
                <p>
                    Multiplayer room: <strong>{room.roomCode}</strong>
                    <br />
                    {isHost
                        ? 'You are the host. You control the story.'
                        : 'Waiting for the host to make a choice.'}
                </p>
            )}
            
            <section className="story-container">
                <h2>{scene.title}</h2>
                <p>{scene.text}</p>

                {scene.choices.length > 0 ? (
                    <div className="story-choices">
                        {scene.choices.map((choice, index) => (
                            <button
                                key={index}
                                className="btn btn-primary m-2"
                                onClick={() => chooseScene(choice.nextScene)}
                                disabled={isMultiplayer && !isHost}
                            >
                                {choice.text}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div>
                        <p>You have reached the end of this chapter!</p>

                        <button 
                            className="btn btn-primary" 
                            onClick={restartStory}
                            disabled={isMultiplayer && !isHost}
                        >Play again</button>
                    </div>
                )}

                <p>
                    Scenes discovered: {visitedScenes.length}
                </p>
            </section>

            <Link to="/menu" className="btn btn-secondary mt-3">
                Return to menu
            </Link>
        </main>
    );
}