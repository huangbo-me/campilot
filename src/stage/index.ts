import { Group } from 'three'
import { deck } from './deck'
import { Fixtures, rigging } from './fixtures'
import { screens } from './screens'
import { illumination } from './lighting'

/** Stage origin is on the ground at downstage centre, facing the +Z audience. */
export function createStage(): Group {
  const stage = new Group()
  stage.name = '主舞台'
  const fixtures = new Fixtures()
  deck(stage, fixtures)
  rigging(fixtures)
  screens(stage, fixtures)
  illumination(stage, fixtures)
  fixtures.attach(stage)
  return stage
}
