import { EventEmitter } from 'node:events';

const emitter = new EventEmitter();
emitter.setMaxListeners(100);

export function emitMesaUpdate(mesaId: string): void {
  emitter.emit(`mesa:${mesaId}`);
}

export function onMesaUpdate(mesaId: string, listener: () => void): () => void {
  const eventName = `mesa:${mesaId}`;
  emitter.on(eventName, listener);
  return () => {
    emitter.off(eventName, listener);
  };
}
