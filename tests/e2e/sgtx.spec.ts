import { test, expect } from "@playwright/test";

test.describe.serial("SgtX Full E2E Multi-Role Journeys", () => {
  let mintedInviteUrl = "";

  test("1. Visitor opens Gatefold Door, browses public collage & Fengying, triggers Paper Ball decoy, submits Letter & moderated Comment, and gets 404 on restricted resources", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/");

    // Gatefold door visible on first visit
    const door = page.getByTestId("gatefold-open-btn");
    await expect(door).toBeVisible();

    // Small incomplete drag (<85px) must snap back without opening
    const box = await door.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + 25, box.y + box.height / 2, { steps: 3 });
      await page.mouse.up();
      await expect(page.getByTestId("gatefold-door")).toBeVisible();
    }

    // Full click opens gatefold cleanly
    await door.click();
    await expect(page.getByTestId("gatefold-door")).toHaveCount(0);

    // Zero 404/console errors on initial load (including favicon/icon)
    expect(consoleErrors).toEqual([]);

    // Main canvas visible with fixed SgtX + Sgt.X 孤心俱乐部
    await expect(page.getByText("Sgt.X 孤心俱乐部")).toBeVisible();
    await expect(page.getByText("缝影", { exact: true })).toBeVisible();
    // Only enterable rooms remain on the homepage
    await expect(page.getByText("音乐室", { exact: true })).toHaveCount(0);
    await expect(page.getByText("放映室", { exact: true })).toHaveCount(0);
    await expect(page.getByText("听歌记录", { exact: true })).toHaveCount(0);
    await expect(page.getByText("艺术工具", { exact: true })).toHaveCount(0);
    await expect(page.getByText("写点什么", { exact: true })).toBeVisible();

    // Interactive Rain 「雨」 appears after curtain opens
    const rainChar = page.getByTestId("interactive-rain-char");
    await expect(rainChar).toBeVisible();
    const rainBoxBefore = await rainChar.boundingBox();
    expect(rainBoxBefore).not.toBeNull();
    if (rainBoxBefore) {
      // Short click drops blue raindrops
      await page.mouse.click(
        rainBoxBefore.x + rainBoxBefore.width / 2,
        rainBoxBefore.y + rainBoxBefore.height / 2
      );
      await page.waitForTimeout(150);

      // Long press (>220ms) + drag moves 「雨」 cleanly
      const rainBoxMid = (await rainChar.boundingBox()) ?? rainBoxBefore;
      await page.mouse.move(
        rainBoxMid.x + rainBoxMid.width / 2,
        rainBoxMid.y + rainBoxMid.height / 2
      );
      await page.mouse.down();
      await page.waitForTimeout(280);
      await page.mouse.move(
        rainBoxMid.x + 120,
        rainBoxMid.y + 80,
        { steps: 5 }
      );
      await page.mouse.up();
      const rainBoxAfter = await rainChar.boundingBox();
      expect(rainBoxAfter && Math.abs(rainBoxAfter.x - rainBoxMid.x) > 40).toBe(true);
    }

    // Reload in same session skips gatefold door
    await page.reload();
    await expect(page.getByTestId("gatefold-open-btn")).toHaveCount(0);

    // Clicking Secret Paper Ball shows harmless decoy note
    await page.getByTestId("secret-paper-ball").click();
    await expect(page.getByTestId("paper-ball-decoy-modal")).toBeVisible();
    await page.getByRole("button", { name: "揉回去" }).click();

    // Direct access to /secret, restricted article, and restricted album returns 404
    const secretRes = await page.goto("/secret");
    expect(secretRes?.status()).toBe(404);

    const privArtRes = await page.goto("/articles/friends-night-train-notes");
    expect(privArtRes?.status()).toBe(404);

    const privAlbumRes = await page.goto("/fengying/rooftop-friends-only");
    expect(privAlbumRes?.status()).toBe(404);

    // Removed placeholder rooms are no longer reachable
    for (const removed of ["/music", "/cinema", "/listening", "/tools"]) {
      const removedRes = await page.goto(removed);
      expect(removedRes?.status()).toBe(404);
    }

    // Public article + Visitor comment (held pending)
    await page.goto("/articles");
    await expect(
      page.getByText("在晴天与纸纹之间开一家孤心俱乐部")
    ).toBeVisible();
    await expect(
      page.getByText("仅写给「挚友」圈层的夜车随笔")
    ).toHaveCount(0);

    await page
      .getByText("在晴天与纸纹之间开一家孤心俱乐部")
      .click();
    await page.getByPlaceholder("怎么称呼你？").fill("E2E访客");
    await page.getByPlaceholder("留下一句读后感…").fill("这是一条待审核访客留言");
    await page.getByRole("button", { name: "贴上留言" }).click();
    await expect(
      page.getByText("你的留言已收到，站主审核通过后会贴在这里。")
    ).toBeVisible();

    // Public Fengying album & lightbox
    await page.goto("/fengying");
    await expect(page.getByText("晴天的下午")).toBeVisible();
    await expect(page.getByText("天台胶片（挚友限定）")).toHaveCount(0);
    await page.getByText("晴天的下午").click();
    await expect(page.getByText("晴空蓝窗台与向日葵反光")).toBeVisible();
    await page.getByText("晴空蓝窗台与向日葵反光").click();
    await expect(page.getByRole("button", { name: "关闭大图" })).toBeVisible();
    await page.getByRole("button", { name: "关闭大图" }).click();

    // Public Letter submission
    await page.goto("/letters");
    await page.getByPlaceholder("怎么落款？").fill("深夜来信者");
    await page
      .getByPlaceholder("展信佳…")
      .fill("你好 SgtX，很喜欢这版明快拼贴。");
    await page.getByRole("button", { name: "封口投递" }).click();
    await expect(
      page.getByText("信已投入邮箱，站主拆阅审核后若精选上墙会展示在右侧。")
    ).toBeVisible();
  });

  test("2. Owner logs in, writes a block article, approves Visitor comment & letter, updates turntable, and mints an invite", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => sessionStorage.setItem("sgtx_gatefold_opened_v1", "1"));
    await page.reload();

    await page.getByTestId("top-right-login-btn").click();
    await page.getByPlaceholder("输入账号名").fill("sgtx");
    await page.getByPlaceholder("••••••••").fill("sgtx-owner-demo");
    await page.getByRole("button", { name: "核验通行证" }).click();

    await expect(page.getByRole("link", { name: "工作台" })).toBeVisible();
    await page.getByRole("link", { name: "工作台" }).click();
    await expect(
      page.getByRole("heading", { name: "俱乐部后台工作桌" })
    ).toBeVisible();

    // Approve pending visitor comment
    await page.getByRole("link", { name: "评论审核" }).click();
    await expect(page.getByText("这是一条待审核访客留言")).toBeVisible();
    await page.getByRole("button", { name: "审核通过" }).first().click();

    // Approve pending visitor letter with reply
    await page.getByRole("link", { name: "来信审核" }).click();
    await expect(
      page.getByText("你好 SgtX，很喜欢这版明快拼贴。")
    ).toBeVisible();
    await page
      .getByPlaceholder("写一句回信…")
      .first()
      .fill("收到！祝你今晚听歌愉快。");
    await page
      .getByRole("button", { name: "通过并公开上墙" })
      .first()
      .click();

    // Verify on public Letter Wall
    await page.goto("/letters");
    await expect(page.getByText("收到！祝你今晚听歌愉快。")).toBeVisible();

    // Create new article in Notion-like block editor + verify slash menu tracks cursor
    await page.goto("/studio/articles/new");
    await page
      .getByPlaceholder("在这里写下文章标题…")
      .fill("E2E 块编辑测试文章");
    await page.locator(".ProseMirror").click();
    await page.keyboard.type("第一行\n第二行\n第三行\n第四行\n第五行\n/");
    const slashMenu = page.getByTestId("slash-command-menu");
    await expect(slashMenu).toBeVisible();
    const menuBox = await slashMenu.boundingBox();
    expect(menuBox && menuBox.y > 460).toBe(true);
    await page.keyboard.press("Escape");
    await page.keyboard.type("这是在块式编辑器里写出的第一段正文。");
    await expect(page.getByTestId("block-drag-handle")).toBeVisible();
    await page.getByRole("button", { name: "发布文章" }).click();
    await expect(page.getByText("已发布并同步权限")).toBeVisible();

    // Update Turntable daily slot
    await page.goto("/studio/turntable");
    const inputs = page.locator("input[type='text']");
    await inputs.nth(1).fill("Slanted and Enchanted");
    await page
      .getByRole("button", { name: "保存此唱片展位" })
      .first()
      .click();
    await expect(page.getByText("已更新「今日，放在手边」唱片展位")).toBeVisible();

    // Mint an invite for 挚友 circle
    await page.goto("/studio/members");
    await page.getByPlaceholder("例如：阿林").fill("新朋友E2E");
    await page.getByRole("checkbox", { name: "挚友" }).first().check();
    await page
      .getByRole("button", { name: "生成邀请链接（72小时有效）" })
      .click();

    const inviteInput = page.locator("input[readonly]");
    await expect(inviteInput).toBeVisible();
    mintedInviteUrl = await inviteInput.inputValue();
    expect(mintedInviteUrl).toContain("/invite/");
  });

  test("3. Invited Member activates account, accesses Circle-restricted Article & Fengying Album, posts instant Comment, and gets decoy on Paper Ball", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(mintedInviteUrl);
    await page.getByPlaceholder("例如: midnight_friend").fill("e2efriend");
    await page.getByPlaceholder("你在评论与签名处显示的名字").fill("新朋友E2E");
    await page.locator("input[type='password']").fill("friend-pass-123");
    await page.getByRole("button", { name: "激活通行证并进入 SgtX" }).click();

    await page.waitForURL("**/");
    await page.evaluate(() => sessionStorage.setItem("sgtx_gatefold_opened_v1", "1"));
    await page.reload();

    // Can see Circle-restricted article & comment immediately
    await page.goto("/articles/friends-night-train-notes");
    await expect(
      page.getByText("仅写给「挚友」圈层的夜车随笔")
    ).toBeVisible();
    await page.getByPlaceholder("留下一句读后感…").fill("挚友即时留言测试");
    await page.getByRole("button", { name: "贴上留言" }).click();
    await expect(page.getByText("挚友即时留言测试")).toBeVisible();

    // Can see Circle-restricted Fengying album
    await page.goto("/fengying/rooftop-friends-only");
    await expect(
      page.getByRole("heading", { name: "天台胶片（挚友限定）" })
    ).toBeVisible();
    await expect(page.getByText("天台吹风时拍的最后一张")).toBeVisible();

    // Still gets decoy on Paper Ball and 404 on /secret
    await page.goto("/");
    await page.getByTestId("secret-paper-ball").click();
    await expect(page.getByTestId("paper-ball-decoy-modal")).toBeVisible();

    const secRes = await page.goto("/secret");
    expect(secRes?.status()).toBe(404);

    await context.close();
  });

  test("4. Secret-Pass Partner clicks Paper Ball and enters the reserved Secret Space", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("/");
    await page.evaluate(() => sessionStorage.setItem("sgtx_gatefold_opened_v1", "1"));
    await page.reload();

    await page.getByTestId("top-right-login-btn").click();
    await page.getByPlaceholder("输入账号名").fill("lover");
    await page.getByPlaceholder("••••••••").fill("demo-password");
    await page.getByRole("button", { name: "核验通行证" }).click();
    await expect(page.getByText("晚风")).toBeVisible();

    await page.getByTestId("secret-paper-ball").click();
    await page.waitForURL("**/secret");
    await expect(page.getByText("拾起这张纸团以后")).toBeVisible();
    await expect(
      page.getByText("这里是预留给站主与恋人的专属空白区域。")
    ).toBeVisible();

    await context.close();
  });
});
