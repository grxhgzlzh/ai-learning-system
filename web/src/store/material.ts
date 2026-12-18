import { defineStore } from 'pinia';
import { categoryApi, tagApi, type Category, type Tag } from '@/api/material';

interface MaterialState {
  categories: Category[];
  tags: Tag[];
  categoriesLoaded: boolean;
  tagsLoaded: boolean;
}

export const useMaterialStore = defineStore('material', {
  state: (): MaterialState => ({
    categories: [],
    tags: [],
    categoriesLoaded: false,
    tagsLoaded: false,
  }),

  actions: {
    async loadCategories(force = false) {
      if (this.categoriesLoaded && !force) return this.categories;
      const tree = await categoryApi.tree();
      this.categories = tree;
      this.categoriesLoaded = true;
      return tree;
    },

    async loadTags(force = false) {
      if (this.tagsLoaded && !force) return this.tags;
      const tags = await tagApi.hot();
      this.tags = tags;
      this.tagsLoaded = true;
      return tags;
    },

    clearCache() {
      this.categoriesLoaded = false;
      this.tagsLoaded = false;
    },
  },
});
