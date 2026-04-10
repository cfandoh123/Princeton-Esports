import SwiftUI

struct ChatListView: View {
    @EnvironmentObject var chat: ChatStore
    @EnvironmentObject var auth: AuthStore

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            ScrollView {
                LazyVStack(spacing: 10) {
                    if chat.conversations.isEmpty {
                        Text("No conversations yet.")
                            .font(.subheadline).foregroundStyle(Theme.textMuted)
                            .padding(.top, 60)
                    } else {
                        ForEach(chat.conversations) { conv in
                            NavigationLink(destination: ChatThreadView(conversation: conv)) {
                                row(conv)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .padding(16)
            }
        }
        .navigationTitle("Chat")
        .task { await chat.fetchConversations() }
    }

    @ViewBuilder
    private func row(_ conv: Conversation) -> some View {
        let name = chat.otherParticipantName(for: conv, currentUserId: auth.user?.id ?? 0)
        let unread = conv.unreadCountByUser[auth.user?.id ?? 0] ?? 0
        Card {
            HStack(spacing: 12) {
                Avatar(name: name, size: 44)
                VStack(alignment: .leading, spacing: 4) {
                    Text(name).font(.subheadline.bold()).foregroundStyle(Theme.textPrimary)
                    Text(conv.lastMessage ?? "No messages yet")
                        .font(.caption).foregroundStyle(Theme.textSecondary)
                        .lineLimit(1)
                }
                Spacer()
                if unread > 0 {
                    Text("\(unread)")
                        .font(.caption.bold())
                        .foregroundStyle(.white)
                        .frame(minWidth: 20, minHeight: 20)
                        .padding(.horizontal, 6)
                        .background(Theme.orange)
                        .clipShape(Capsule())
                }
            }
        }
    }
}

struct ChatThreadView: View {
    let conversation: Conversation
    @EnvironmentObject var chat: ChatStore
    @EnvironmentObject var auth: AuthStore
    @State private var input: String = ""

    var messages: [Message] { chat.messagesByConv[conversation.id] ?? [] }
    var title: String {
        chat.otherParticipantName(for: conversation, currentUserId: auth.user?.id ?? 0)
    }

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                ScrollViewReader { proxy in
                    ScrollView {
                        LazyVStack(spacing: 10) {
                            ForEach(messages) { msg in
                                bubble(msg)
                                    .id(msg.id)
                            }
                        }
                        .padding(16)
                    }
                    .onChange(of: messages.count) { _, _ in
                        if let last = messages.last {
                            withAnimation { proxy.scrollTo(last.id, anchor: .bottom) }
                        }
                    }
                }

                composer
            }
        }
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .task { await chat.fetchMessages(convId: conversation.id) }
    }

    @ViewBuilder
    private func bubble(_ msg: Message) -> some View {
        let mine = msg.senderId == auth.user?.id
        HStack {
            if mine { Spacer(minLength: 40) }
            VStack(alignment: mine ? .trailing : .leading, spacing: 2) {
                if !mine {
                    Text(msg.senderName).font(.caption2).foregroundStyle(Theme.textMuted)
                }
                Text(msg.content)
                    .font(.subheadline)
                    .foregroundStyle(mine ? .white : Theme.textPrimary)
                    .padding(.horizontal, 12).padding(.vertical, 9)
                    .background(mine ? Theme.orange : Theme.surfaceRaised)
                    .clipShape(RoundedRectangle(cornerRadius: 14))
            }
            if !mine { Spacer(minLength: 40) }
        }
    }

    private var composer: some View {
        HStack(spacing: 10) {
            TextField("Message…", text: $input, axis: .vertical)
                .lineLimit(1...4)
                .foregroundStyle(Theme.textPrimary)
                .padding(.horizontal, 14).padding(.vertical, 10)
                .background(Theme.surface)
                .overlay(Capsule().stroke(Theme.border, lineWidth: 1))
                .clipShape(Capsule())

            Button {
                Task { await send() }
            } label: {
                Image(systemName: "arrow.up.circle.fill")
                    .font(.system(size: 32))
                    .foregroundStyle(input.trimmingCharacters(in: .whitespaces).isEmpty ? Theme.textMuted : Theme.orange)
            }
            .disabled(input.trimmingCharacters(in: .whitespaces).isEmpty)
        }
        .padding(12)
        .background(Theme.surface.overlay(Divider(), alignment: .top))
    }

    private func send() async {
        let text = input
        input = ""
        await chat.sendMessage(convId: conversation.id, content: text)
    }
}
