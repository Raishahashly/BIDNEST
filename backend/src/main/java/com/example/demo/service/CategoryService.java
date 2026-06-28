package com.example.demo.service;

import com.example.demo.component.Category;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.repository.CategoryRepository;

import java.util.List;

@Service
public class CategoryService {



    @Autowired
    private CategoryRepository categoryRepository;



    public Category createCategory(
            Category category){


        return categoryRepository.save(category);


    }



    public List<Category> getCategories(){


        return categoryRepository.findAll();

    }




    public Category updateCategory(Integer id,
                                   Category category){


        Category existingCategory =
                categoryRepository.findById(id)
                        .orElse(null);



        if(existingCategory==null){

            return null;

        }



        existingCategory.setName(
                category.getName()
        );


        existingCategory.setDescription(
                category.getDescription()
        );


        existingCategory.setActive(
                category.getActive()
        );



        return categoryRepository.save(
                existingCategory
        );


    }




    public void deleteCategory(Integer id){

        categoryRepository.deleteById(id);

    }



}
