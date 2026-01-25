import { getRandomAnimal } from '@ts-demo/animal';
import { formatMessage } from '@ts-demo/util';

export function zoo(): string {
  const animal = getRandomAnimal();
  const message = `${animal.name} goes ${animal.sound}`;
  return formatMessage('ZOO', message);
}
