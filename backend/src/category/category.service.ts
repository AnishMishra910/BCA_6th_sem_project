import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../config/prisma/prisma.service';
import { handleErrors } from '../utils';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { TagCacheService } from '../config/caching/tag-cache.service';

@Injectable()
export class CategoryService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly tagCacheService: TagCacheService
  ) { }

  async create(createCategoryDto: CreateCategoryDto): Promise<ApiResponse> {
    try {

      const category = await this.prisma.categories.create({
        data: {
          name: createCategoryDto.name,
        }
      });

      await this.tagCacheService.invalidateTag('category')


      return {
        success: true,
        message: "Category created successfully",
        data: category
      }

    } catch (error) {
      return handleErrors(error)
    }
  }

  async findAll() {
    try {




      const categories = await this.prisma.categories.findMany();



      return {
        success: true,
        message: "Categories fetched successfully",
        data: categories
      }
    } catch (error) {
      return handleErrors(error);
    }
  }

  async findOne(id: number): Promise<ApiResponse> {
    try {



      const category = await this.prisma.categories.findFirst({ where: { id } });

      if (!category) {
        throw new BadRequestException("The category you are trying to fetch doesn't exist")
      }

      return {
        success: true,
        message: "Category fetched successfully",
        data: category
      }
    } catch (error) {
      return handleErrors(error)
    }
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<ApiResponse> {
    try {

      const existingCategory = await this.prisma.categories.findFirst({ where: { id } });

      if (!existingCategory) {
        throw new BadRequestException("The category you are trying to update doesn't exist")
      }



      const category = await this.prisma.categories.update({
        where: { id },
        data: updateCategoryDto
      });

      await this.tagCacheService.invalidateTag('category')



      return {
        success: true,
        message: "Category updated successfully",
        data: category
      }
    } catch (error) {
      return handleErrors(error)
    }
  }

  async remove(id: number): Promise<ApiResponse> {
    try {
      const existingCategory = await this.prisma.categories.findFirst({ where: { id } });

      if (!existingCategory) {
        throw new BadRequestException("The category you are trying to delete doesn't exist")
      }

      await this.tagCacheService.invalidateTag('category')


      const category = await this.prisma.categories.delete({ where: { id } });


      return {
        success: true,
        message: "Category deleted successfully",
        data: category
      }
    } catch (error) {
      return handleErrors(error)
    }
  }
}
