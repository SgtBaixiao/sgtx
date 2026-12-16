"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, KeyRound, Plus, Trash2, HeartHandshake } from "lucide-react";
import { CollageFrame, StampBadge } from "@/components/collage/CollagePrimitives";

interface CircleItem {
  id: string;
  name: string;
  description: string;
}

interface MemberItem {
  id: string;
  username: string;
  displayName: string;
  role: "owner" | "member";
  hasSecretSpacePass: boolean;
  isActive: boolean;
  circleIds: string[];
  circles: CircleItem[];
}

interface InviteItem {
  id: string;
  suggestedName: string;
  presetCircleIdsJson: string;
  grantSecretSpacePass: boolean;
  expiresAt: number;
  usedAt: number | null;
}

export function MembersManager({
  initialCircles,
  initialMembers,
  initialInvites,
}: {
  initialCircles: CircleItem[];
  initialMembers: MemberItem[];
  initialInvites: InviteItem[];
}) {
  const router = useRouter();
  const [circles, setCircles] = useState(initialCircles);
  const [members, setMembers] = useState(initialMembers);
  const [invites, setInvites] = useState(initialInvites);

  // Circle form
  const [circleName, setCircleName] = useState("");
  const [circleDesc, setCircleDesc] = useState("");

  // Invite form
  const [inviteName, setInviteName] = useState("");
  const [inviteCircleIds, setInviteCircleIds] = useState<string[]>([]);
  const [inviteSecret, setInviteSecret] = useState(false);
  const [createdInviteLink, setCreatedInviteLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Direct member form
  const [mUsername, setMUsername] = useState("");
  const [mDisplayName, setMDisplayName] = useState("");
  const [mPassword, setMPassword] = useState("");
  const [mCircleIds, setMCircleIds] = useState<string[]>([]);
  const [mSecret, setMSecret] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);

  async function refreshAll() {
    const [cRes, mRes, iRes] = await Promise.all([
      fetch("/api/studio/circles"),
      fetch("/api/studio/members"),
      fetch("/api/studio/invites"),
    ]);
    if (cRes.ok) setCircles((await cRes.json()).circles);
    if (mRes.ok) setMembers((await mRes.json()).members);
    if (iRes.ok) setInvites((await iRes.json()).invites);
    router.refresh();
  }

  async function handleCreateCircle(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/studio/circles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: circleName, description: circleDesc }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error ?? "创建圈层失败");
      return;
    }
    setCircleName("");
    setCircleDesc("");
    await refreshAll();
  }

  async function handleDeleteCircle(id: string) {
    if (!window.confirm("删除圈层后，相关文章和相册会失去该圈层的授权，确定删除吗？")) return;
    const res = await fetch(`/api/studio/circles/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error ?? "删除圈层失败");
      return;
    }
    await refreshAll();
  }

  async function handleCreateInvite(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/studio/invites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        suggestedName: inviteName,
        presetCircleIds: inviteCircleIds,
        grantSecretSpacePass: inviteSecret,
        expiresInHours: 72,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error ?? "生成邀请失败");
      return;
    }
    const url = `${window.location.origin}/invite/${data.invite.rawToken}`;
    setCreatedInviteLink(url);
    setInviteName("");
    setInviteCircleIds([]);
    setInviteSecret(false);
    await refreshAll();
  }

  async function handleCreateMemberDirect(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/studio/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: mUsername,
        displayName: mDisplayName || mUsername,
        password: mPassword,
        circleIds: mCircleIds,
        hasSecretSpacePass: mSecret,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error ?? "创建成员失败");
      return;
    }
    setMUsername("");
    setMDisplayName("");
    setMPassword("");
    setMCircleIds([]);
    setMSecret(false);
    setNotice(`已创建成员账号：${data.member.displayName}`);
    await refreshAll();
  }

  async function toggleMemberCircle(member: MemberItem, circleId: string) {
    const has = member.circleIds.includes(circleId);
    const next = has
      ? member.circleIds.filter((c) => c !== circleId)
      : [...member.circleIds, circleId];
    const res = await fetch(`/api/studio/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ circleIds: next }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error ?? "更新圈层失败");
      return;
    }
    await refreshAll();
  }

  async function toggleSecretPass(member: MemberItem) {
    const res = await fetch(`/api/studio/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hasSecretSpacePass: !member.hasSecretSpacePass }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error ?? "更新秘密通行权失败");
      return;
    }
    await refreshAll();
  }

  async function toggleActive(member: MemberItem) {
    if (
      member.isActive &&
      !window.confirm(`确定停用「${member.displayName}」吗？停用后其登录会话立即失效。`)
    ) {
      return;
    }
    const res = await fetch(`/api/studio/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !member.isActive }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error ?? "更新账号状态失败");
      return;
    }
    await refreshAll();
  }

  async function revokeInvite(id: string) {
    if (!window.confirm("确定作废这张邀请链接吗？")) return;
    const res = await fetch(`/api/studio/invites/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error ?? "作废邀请失败");
      return;
    }
    await refreshAll();
  }

  function copyLink() {
    if (!createdInviteLink) return;
    navigator.clipboard.writeText(createdInviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-8">
      {notice && (
        <div className="border-2 border-cobalt bg-skymist px-4 py-2 font-mono text-xs text-deepsea">
          {notice}
        </div>
      )}

      {/* Circles Section */}
      <CollageFrame className="p-5">
        <h2 className="font-display text-2xl text-deepsea">
          1. 权限圈层（Circles）
        </h2>
        <p className="mt-1 font-typewriter text-xs text-ink-muted">
          创建不同关系圈层（如：俱乐部成员、挚友、胶片同好），文章与「缝影」相册可按圈层批量授权。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {circles.length === 0 ? (
            <span className="font-mono text-xs text-ink-muted">暂无圈层</span>
          ) : (
            circles.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-2 border-2 border-ink-primary bg-paper-aged px-3 py-1 font-mono text-xs"
              >
                <span>{c.name}</span>
                {c.description && (
                  <span className="text-ink-muted">({c.description})</span>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteCircle(c.id)}
                  className="text-ember hover:opacity-75"
                  aria-label={`删除圈层 ${c.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </span>
            ))
          )}
        </div>

        <form
          onSubmit={handleCreateCircle}
          className="mt-4 flex flex-wrap items-end gap-3"
        >
          <div>
            <label className="mb-1 block font-mono text-xs">圈层名称</label>
            <input
              type="text"
              required
              value={circleName}
              onChange={(e) => setCircleName(e.target.value)}
              placeholder="例如：挚友"
              className="border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs">备注（可选）</label>
            <input
              type="text"
              value={circleDesc}
              onChange={(e) => setCircleDesc(e.target.value)}
              placeholder="线下常见的朋友们"
              className="border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1 border-2 border-ink-primary bg-cobalt px-4 py-1.5 font-mono text-xs text-paper-card"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新增圈层</span>
          </button>
        </form>
      </CollageFrame>

      {/* Mint Invite & Direct Create */}
      <div className="grid gap-6 lg:grid-cols-2">
        <CollageFrame className="p-5">
          <h2 className="font-display text-2xl text-deepsea">
            2. 签发一次性邀请链接
          </h2>
          <p className="mt-1 font-typewriter text-xs text-ink-muted">
            发给朋友或恋人，对方点开链接即可自设账号名与口令。链接使用一次后立即失效。
          </p>

          <form onSubmit={handleCreateInvite} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block font-mono text-xs">
                对方默认昵称提示（可选）
              </label>
              <input
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="例如：阿林"
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
              />
            </div>

            {circles.length > 0 && (
              <div>
                <span className="mb-1 block font-mono text-xs">预分配圈层</span>
                <div className="flex flex-wrap gap-2">
                  {circles.map((c) => {
                    const checked = inviteCircleIds.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`cursor-pointer border px-2.5 py-1 font-mono text-xs ${
                          checked
                            ? "border-ink-primary bg-skymist text-deepsea"
                            : "border-ink-primary/40 bg-paper-base"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mr-1.5"
                          checked={checked}
                          onChange={() =>
                            setInviteCircleIds((prev) =>
                              checked
                                ? prev.filter((x) => x !== c.id)
                                : [...prev, c.id]
                            )
                          }
                        />
                        {c.name}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 border border-dashed border-ember/60 bg-paper-aged/60 px-3 py-2 font-mono text-xs text-ember">
              <input
                type="checkbox"
                checked={inviteSecret}
                onChange={(e) => setInviteSecret(e.target.checked)}
              />
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>同时授予「秘密空间通行权」（揉皱纸团专属权限）</span>
            </label>

            <button
              type="submit"
              className="border-2 border-ink-primary bg-cobalt px-4 py-2 font-mono text-xs text-paper-card"
            >
              生成邀请链接（72小时有效）
            </button>
          </form>

          {createdInviteLink && (
            <div className="mt-4 border-2 border-ink-primary bg-skymist p-3">
              <p className="font-mono text-[11px] uppercase text-deepsea">
                已签发一次性链接（请妥善发送）：
              </p>
              <div className="mt-1 flex items-center gap-2">
                <input
                  readOnly
                  value={createdInviteLink}
                  className="flex-1 border border-ink-primary bg-paper-card px-2 py-1 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex items-center gap-1 border border-ink-primary bg-paper-card px-2.5 py-1 font-mono text-xs"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-leaf" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? "已复制" : "复制"}</span>
                </button>
              </div>
            </div>
          )}

          {invites.length > 0 && (
            <div className="mt-5 space-y-2 border-t border-dashed border-ink-primary/30 pt-3">
              <p className="font-mono text-xs text-ink-muted">最近签发记录</p>
              {invites.slice(0, 5).map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between border border-ink-primary/30 bg-paper-base px-2.5 py-1.5 font-mono text-xs"
                >
                  <span>
                    {inv.suggestedName || "未命名受邀人"}{" "}
                    {inv.grantSecretSpacePass && "· 含秘密通行权"}{" "}
                    {inv.usedAt ? "· 已激活" : "· 待使用"}
                  </span>
                  {!inv.usedAt && (
                    <button
                      type="button"
                      onClick={() => revokeInvite(inv.id)}
                      className="text-ember hover:underline"
                    >
                      作废
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CollageFrame>

        <CollageFrame className="p-5">
          <h2 className="font-display text-2xl text-deepsea">
            3. 直接创建成员账号
          </h2>
          <p className="mt-1 font-typewriter text-xs text-ink-muted">
            由站主直接设置好账号名与初始口令。
          </p>

          <form onSubmit={handleCreateMemberDirect} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs">账号名</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={mUsername}
                  onChange={(e) => setMUsername(e.target.value)}
                  className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs">显示昵称</label>
                <input
                  type="text"
                  required
                  value={mDisplayName}
                  onChange={(e) => setMDisplayName(e.target.value)}
                  className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs">
                初始口令（至少6位）
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={mPassword}
                onChange={(e) => setMPassword(e.target.value)}
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
              />
            </div>

            {circles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {circles.map((c) => {
                  const checked = mCircleIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`cursor-pointer border px-2.5 py-1 font-mono text-xs ${
                        checked
                          ? "border-ink-primary bg-skymist text-deepsea"
                          : "border-ink-primary/40 bg-paper-base"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="mr-1.5"
                        checked={checked}
                        onChange={() =>
                          setMCircleIds((prev) =>
                            checked
                              ? prev.filter((x) => x !== c.id)
                              : [...prev, c.id]
                          )
                        }
                      />
                      {c.name}
                    </label>
                  );
                })}
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 font-mono text-xs text-ember">
              <input
                type="checkbox"
                checked={mSecret}
                onChange={(e) => setMSecret(e.target.checked)}
              />
              <span>授予「秘密空间通行权」</span>
            </label>

            <button
              type="submit"
              className="border-2 border-ink-primary sunny-sheen px-4 py-2 font-mono text-xs text-ink-primary"
            >
              创建成员账号
            </button>
          </form>
        </CollageFrame>
      </div>

      {/* Members Directory */}
      <CollageFrame className="p-5">
        <h2 className="font-display text-2xl text-deepsea">
          4. 成员名单与差异化权限分配
        </h2>
        <div className="mt-4 space-y-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col gap-3 border-2 border-ink-primary bg-paper-base p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-xl text-ink-primary">
                    {m.displayName}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">
                    @{m.username}
                  </span>
                  <StampBadge tone={m.role === "owner" ? "cobalt" : "sunny"}>
                    {m.role === "owner" ? "站主" : "成员"}
                  </StampBadge>
                  {m.hasSecretSpacePass && (
                    <StampBadge tone="ember">
                      <KeyRound className="h-3 w-3" />
                      秘密空间通行权
                    </StampBadge>
                  )}
                  {!m.isActive && <StampBadge tone="ink">已停用</StampBadge>}
                </div>

                {m.role === "member" && circles.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] text-ink-muted">
                      所属圈层：
                    </span>
                    {circles.map((c) => {
                      const active = m.circleIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleMemberCircle(m, c.id)}
                          className={`border px-2 py-0.5 font-mono text-[11px] ${
                            active
                              ? "border-ink-primary bg-cobalt text-paper-card"
                              : "border-ink-primary/35 bg-paper-card text-ink-muted"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {m.role === "member" && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSecretPass(m)}
                    className={`border-2 border-ink-primary px-3 py-1 font-mono text-xs ${
                      m.hasSecretSpacePass
                        ? "bg-ember text-paper-card"
                        : "bg-paper-card text-ink-primary"
                    }`}
                  >
                    {m.hasSecretSpacePass ? "收回秘密通行权" : "授予秘密通行权"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(m)}
                    className="border-2 border-ink-primary bg-paper-aged px-3 py-1 font-mono text-xs text-ink-primary"
                  >
                    {m.isActive ? "停用账号" : "恢复启用"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CollageFrame>
    </div>
  );
}
