import { expect, test, type Page } from '@playwright/test'

function button(p: Page, name: string) {
  return p.getByRole('button', { name, exact: true })
}

async function monitor(p: Page) {
  return p.locator('#lens-preview').evaluate((c: HTMLCanvasElement) => {
    const pixels = c.getContext('2d')!.getImageData(0, 0, 640, 360).data
    let total = 0
    for (let i = 0; i < pixels.length; i += 16) total += pixels[i]
    return total
  })
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.world')).toBeVisible()
  await expect(page.locator('.status')).toContainText('已自动保存')
})

test('3D drag, undo, change lens, fullscreen and view switch', async ({ page: p }) => {
  await expect.poll(() => monitor(p)).toBeGreaterThan(0)
  const before = await monitor(p)
  await p.mouse.move(696, 706)
  await p.mouse.down()
  await p.mouse.move(758, 688, { steps: 4 })
  await p.mouse.up()
  const x = p.getByRole('textbox', { name: 'X', exact: true })
  await expect(x).not.toHaveValue('0')
  await button(p, '撤销').click()
  await expect(x).toHaveValue('0')
  await p.getByRole('textbox', { name: '焦距' }).fill('58')
  await p.keyboard.press('Enter')
  await expect.poll(() => monitor(p)).not.toEqual(before)
  await button(p, '放大机位预览').click()
  await expect(button(p, '返回布机')).toBeVisible()
  await p.keyboard.press('Escape')
  for (const view of ['俯视', '正视', '等轴测', '自由视角']) {
    await button(p, view).click()
    await expect(p.locator('.status')).toContainText(view)
  }
})

test('catalog editing, autosave, project file, visibility and export', async ({ page: p }) => {
  await button(p, '工具库').click()
  await button(p, 'PTZ').click()
  await button(p, '添加机位').click()
  await expect(p.locator('.status')).toContainText('11 个机位')
  await p.getByLabel('机位名称').fill('新机位')
  await p.keyboard.press('Enter')
  await expect(p.locator('.status')).toContainText('已自动保存')
  await p.reload()
  await expect(p.locator('.camRow')).toHaveCount(11)
  await p.getByText('新机位', { exact: true }).click()
  const file = p.waitForEvent('download')
  await button(p, '保存').click()
  const path = await (await file).path()
  await button(p, '删除机位').click()
  await button(p, '确认删除').click()
  await expect(p.locator('.camRow')).toHaveCount(10)
  await button(p, '项目管理').click()
  const choose = p.waitForEvent('filechooser')
  await button(p, '打开').click()
  p.once('dialog', (d) => d.accept())
  await (await choose).setFiles(path)
  await expect(p.locator('.camRow')).toHaveCount(11)
  await button(p, '隐藏 C01').click()
  await button(p, '导出图纸').click()
  await expect(p.locator('.cp-drawing-sheets svg').first()).toBeVisible()
  for (const name of ['图纸 SVG', '机位表 CSV']) {
    const download = p.waitForEvent('download')
    await button(p, name).click()
    expect((await download).suggestedFilename()).toMatch(/\.(svg|csv)$/)
  }
})

test('measurements and annotation stay in portable plan', async ({ page: p }) => {
  await button(p, '俯视').click()
  await button(p, '测距').click()
  await p.mouse.click(470, 415)
  await p.mouse.click(570, 415)
  await button(p, '标注').click()
  p.once('dialog', (dialog) => dialog.accept('舞台入口'))
  await p.mouse.click(450, 635)
  await button(p, '导出图纸').click()
  await expect(p.locator('.cp-drawing-sheets')).toContainText('舞台入口')
})

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('one preview, open, close and add on rotation', async ({ page: p }) => {
    await button(p, '参数').tap()
    await expect(p.locator('#lens-preview')).toHaveCount(1)
    await expect.poll(() => monitor(p)).toBeGreaterThan(0)
    await button(p, '关闭面板').tap()
    await expect(p.locator('.sheet')).toHaveCount(0)
    await p.setViewportSize({ width: 844, height: 390 })
    await button(p, '工具库').tap()
    await p.locator('.kindGrid').first().getByText('游机').tap()
    await p.locator('.sheet').getByRole('button', { name: '添加机位' }).tap()
    await expect(p.locator('.status')).toContainText('11 个机位')
    await button(p, '参数').tap()
    await expect.poll(() => monitor(p)).toBeGreaterThan(0)
    await button(p, '放大机位预览').tap()
    await button(p, '返回布机').tap()
    await button(p, '导出图纸').tap()
    await expect(p.locator('.cp-drawing-panel')).toBeVisible()
  })
})

test('import floor image, calibrate it, check drawing, then remove', async ({ page: p }) => {
  await button(p, '舞台底图').click()
  const choose = p.waitForEvent('filechooser')
  await button(p, '导入平面图').click()
  await (await choose).setFiles('public/catalog/0.webp')
  await expect(p.locator('.planThumb')).toBeVisible()
  await button(p, '两点标定').click()
  await p.mouse.click(490, 500)
  p.once('dialog', async (dialog) => {
    await dialog.accept('5')
  })
  await p.mouse.click(640, 500)
  await expect(p.getByRole('status')).toContainText('标定完成')
  await button(p, '导出图纸').click()
  await expect(p.locator('.cp-drawing-sheets image')).toHaveCount(1)
  await button(p, '关闭图纸').click()
  await button(p, '舞台底图').click()
  await button(p, '移除').click()
  await expect(p.locator('.planThumb')).toHaveCount(0)
})

test('two touch points zoom the view without changing any selected position', async ({ page: p }) => {
  const surface = p.locator('.stageHost')
  const before = await p
    .locator('.xyz input')
    .evaluateAll((items) => items.map((el) => (el as HTMLInputElement).value))
  await surface.evaluate((el) => {
    function send(name: string, id: number, x: number, y: number) {
      // Synthetic input checks gesture arbitration only. Native touch remains a device test.
      el.dispatchEvent(
        new PointerEvent(name, {
          pointerId: id,
          clientX: x,
          clientY: y,
          pointerType: 'touch',
          bubbles: true,
        }),
      )
    }
    const capture = el.setPointerCapture
    el.setPointerCapture = () => {}
    try {
      send('pointerdown', 10, 696, 706)
      send('pointerdown', 11, 520, 400)
      send('pointermove', 11, 390, 270)
      send('pointerup', 11, 390, 270)
      send('pointerup', 10, 696, 706)
    } finally {
      el.setPointerCapture = capture
    }
  })
  await expect(p.locator('.zoomVal')).not.toHaveText('100%')
  expect(
    await p
      .locator('.xyz input')
      .evaluateAll((items) => items.map((el) => (el as HTMLInputElement).value)),
  ).toEqual(before)
})
