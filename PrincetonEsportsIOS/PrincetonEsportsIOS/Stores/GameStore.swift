import Foundation

@MainActor
final class GameStore: ObservableObject {
    @Published var games: [Game] = []
    @Published var categories: [String] = []
    @Published var selectedCategory: String? = nil

    func load() async {
        async let g = MockAPI.shared.games(category: selectedCategory)
        async let c = MockAPI.shared.gameCategories()
        let (gs, cs) = await (g, c)
        self.games = gs
        self.categories = cs
    }

    func select(category: String?) async {
        selectedCategory = category
        games = await MockAPI.shared.games(category: category)
    }
}
