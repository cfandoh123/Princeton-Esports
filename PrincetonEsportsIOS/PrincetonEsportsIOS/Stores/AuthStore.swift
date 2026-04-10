import Foundation

@MainActor
final class AuthStore: ObservableObject {
    @Published var user: User?
    @Published var authenticated = false
    @Published var loading = true

    func checkAuth() async {
        loading = true
        do {
            let me = try await MockAPI.shared.me()
            self.user = me
            self.authenticated = true
        } catch {
            self.user = nil
            self.authenticated = false
        }
        loading = false
    }

    func login() {
        authenticated = true
        Task { await checkAuth() }
    }

    func logout() {
        user = nil
        authenticated = false
    }

    func refreshProfile() async {
        if let me = try? await MockAPI.shared.me() {
            self.user = me
        }
    }
}
