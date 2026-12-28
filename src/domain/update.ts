/** One step of the whole simulation. */
import { stepBird } from '@/domain/animals/bird';
import { stepBirdPair } from '@/domain/animals/birdPair';
import { stepCat } from '@/domain/animals/cat';
import { stepDucks } from '@/domain/animals/ducks';
import { stepOwl } from '@/domain/animals/owl';
import { stepRabbit } from '@/domain/animals/rabbit';
import { stepSquirrel } from '@/domain/animals/squirrel';
import { stepFrog } from '@/domain/animals/frog';
import { stepBugs } from '@/domain/animals/insects';
import { stepTurtle } from '@/domain/animals/turtle';
import { stepVisits } from '@/domain/animals/visits';
import { stepBoats } from '@/domain/boats';
import { stepBook } from '@/domain/book';
import { stepBreath } from '@/domain/breath';
import { stepCam } from '@/domain/camera';
import { stepFireworks } from '@/domain/fireworks';
import { fish, pond, stepFish } from '@/domain/fish';
import { stepLeaves, stepRaft } from '@/domain/leaves';
import { randomSpot } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { stepShi } from '@/domain/shishi';
import { stepSky } from '@/domain/sky';
import { stepWaterfall } from '@/domain/waterfall';
import { stepWish } from '@/domain/wishes';
import { ripple, world } from '@/domain/world';
import { clamp, rand } from '@/shared/math';
import { POOL_X0, POOL_X1, POOL_Z0, POOL_Z1 } from '@/shared/projection';

export function update(dt: number) {
  world.time += dt;
  stepCam(dt);
  stepBreath(dt);
  world.wet += clamp((world.raining ? 1 : 0) - world.wet, -dt * 0.7, dt * 0.7);
  for (const f of fish) stepFish(f, dt);
  for (const f of pond.fry) stepFish(f, dt);
  stepLeaves(dt);
  stepRaft(dt);
  stepWish(dt);
  stepTurtle(dt);
  stepCat(dt);
  stepBird(dt);
  stepBirdPair(dt);
  stepVisits(dt);
  stepSquirrel(dt);
  stepRabbit(dt);
  stepDucks(dt);
  stepOwl(dt);
  stepBoats(dt);
  stepFireworks(dt);
  stepWaterfall(dt);
  stepBook(dt);
  stepShi(dt);
  stepFrog(dt);
  stepBugs(dt);
  stepSky(dt);
  if (pond.hover) pond.hoverTime += dt;
  for (const p of pond.pellets) {
    p.t -= dt;
    if (p.h > 0) {
      p.v -= dt * 3;
      p.h += p.v * dt;
      if (p.h <= 0) {
        p.h = 0;
        ripple(p.x, p.z, 0.03, 0.012);
      }
    }
  }
  pond.pellets = pond.pellets.filter((p) => p.t > 0);
  if (world.wet > 0.25) {
    let n = dt * 170 * world.wet * settings.rainAmt;
    n = (n | 0) + (Math.random() < n % 1 ? 1 : 0);
    while (n--) {
      ripple(
        rand(POOL_X0 + 0.1, POOL_X1 - 0.1),
        rand(POOL_Z0 + 0.1, POOL_Z1 - 0.1),
        rand(0.015, 0.024),
        -rand(0.016, 0.036),
      );
    }
  } else if (Math.random() < dt * 0.35) {
    const [x, z] = randomSpot();
    ripple(x, z, 0.03, 0.006);
  }
}
